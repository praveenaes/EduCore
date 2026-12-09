import { injectable, inject } from 'inversify';
import { TYPES } from '@/config/di/types';
import { IChatGroupRepository, ChatGroupFilters, ChatGroupPagination } from '@/domain/repositories/IChatGroupRepository';
import { IChatMessageRepository } from '@/domain/repositories/IChatMessageRepository';
import { IGetUserChatGroupsUseCase } from '@/application/ports/use-cases/chat/IGetUserChatGroupsUseCase';
import { ChatGroupResponseDTO } from '@/application/dto/chat/chatDtos';

@injectable()
export class GetUserChatGroups implements IGetUserChatGroupsUseCase {
  constructor(
    @inject(TYPES.ChatGroupRepository)
    private _groupRepo: IChatGroupRepository,
    @inject(TYPES.ChatMessageRepository)
    private _messageRepo: IChatMessageRepository
  ) {}

  async execute(
    userId: string,
    filters?: ChatGroupFilters,
    pagination?: ChatGroupPagination
  ): Promise<{ groups: ChatGroupResponseDTO[]; total: number }> {
    const result = await this._groupRepo.findByUser(userId, filters, pagination);

    const activeGroupIds: string[] = [];
    const sinceByGroup = new Map<string, Date>();

    for (const group of result.groups) {
      if (group.id && group.isMember(userId)) {
        activeGroupIds.push(group.id);
        const member = group.members.find(
          (m) => String(m.userId) === String(userId) && !m.leftAt
        );
        if (member?.joinedAt) {
          sinceByGroup.set(group.id, member.joinedAt);
        }
      }
    }

    const unreadByGroup = await this._messageRepo.countUnreadByGroups(
      activeGroupIds,
      userId,
      sinceByGroup
    );

    return {
      groups: result.groups.map((g) => ({
        ...(g.toJSON() as ChatGroupResponseDTO),
        unreadCount: g.id ? unreadByGroup.get(g.id) || 0 : 0,
      })),
      total: result.total,
    };
  }
}