import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { ChatGroup } from '../../types/chat';
import { getMyChatGroupsApi } from '../../services/chatService';

interface ChatUnreadState {
  unreadCountsByGroup: Record<string, number>;
  activeGroupId: string | null;
  loaded: boolean;
}

const initialState: ChatUnreadState = {
  unreadCountsByGroup: {},
  activeGroupId: null,
  loaded: false,
};

export const fetchChatUnreadCounts = createAsyncThunk(
  'chat/fetchUnreadCounts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getMyChatGroupsApi();
      return response.data.data.groups;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to fetch chat unread counts'
      );
    }
  }
);

const applyGroupsUnreadCounts = (
  state: ChatUnreadState,
  groups: ChatGroup[]
) => {
  const nextCounts: Record<string, number> = {};
  for (const group of groups) {
    if (!group.id) continue;
    nextCounts[group.id] =
      state.activeGroupId === group.id ? 0 : group.unreadCount || 0;
  }
  state.unreadCountsByGroup = nextCounts;
  state.loaded = true;
};

export const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setGroupUnreadCounts: (state, action: PayloadAction<ChatGroup[]>) => {
      applyGroupsUnreadCounts(state, action.payload);
    },
    incrementGroupUnread: (
      state,
      action: PayloadAction<{
        groupId?: string;
        senderId?: string;
        currentUserId?: string;
        isAi?: boolean;
      }>
    ) => {
      const { groupId, senderId, currentUserId, isAi } = action.payload;
      if (!groupId) return;
      if (state.activeGroupId === groupId) return;
      if (!isAi && currentUserId && senderId && String(senderId) === String(currentUserId)) {
        return;
      }
      state.unreadCountsByGroup[groupId] =
        (state.unreadCountsByGroup[groupId] || 0) + 1;
    },
    clearGroupUnread: (state, action: PayloadAction<string>) => {
      if (!action.payload) return;
      state.unreadCountsByGroup[action.payload] = 0;
    },
    setActiveChatGroupId: (state, action: PayloadAction<string | null>) => {
      state.activeGroupId = action.payload;
      if (action.payload) {
        state.unreadCountsByGroup[action.payload] = 0;
      }
    },
    resetChatUnread: (state) => {
      state.unreadCountsByGroup = {};
      state.activeGroupId = null;
      state.loaded = false;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchChatUnreadCounts.fulfilled, (state, action) => {
      applyGroupsUnreadCounts(state, action.payload);
    });
  },
});

export const {
  setGroupUnreadCounts,
  incrementGroupUnread,
  clearGroupUnread,
  setActiveChatGroupId,
  resetChatUnread,
} = chatSlice.actions;

export default chatSlice.reducer;
