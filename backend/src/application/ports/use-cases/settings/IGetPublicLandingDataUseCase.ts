import { PublicLandingDataDTO } from "@/application/dto/settings/publicLandingDtos";

export interface IGetPublicLandingDataUseCase {
  execute(): Promise<PublicLandingDataDTO>;
}
