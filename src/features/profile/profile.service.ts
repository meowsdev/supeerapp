import { api } from '@/lib/api';
import { type PickedImage, uploadImage } from '@/lib/image-upload';
import type { AppUser, SavedAddress } from '@/types/user.types';
import type {
  CatalogSubService,
  CompleteProfileRequest,
  MyActivity,
  MyServiceArea,
  MySkill,
  UsernameAnswer,
} from './profile.types';

/** Everything the profile form sends. A screen never calls axios itself. */
export const profileService = {
  async usernameAvailable(username: string): Promise<UsernameAnswer> {
    const { data } = await api.get<UsernameAnswer>('/auth/username-available', {
      params: { username },
    });
    return data;
  },

  /** What this person has done here: orders, rating, money, and their reviews. */
  async myActivity(): Promise<MyActivity> {
    const { data } = await api.get<MyActivity>('/partner-review/me/received');
    return data;
  },

  /** The services this worker takes orders for, as they set them on the web. */
  async mySkills(): Promise<MySkill[]> {
    const { data } = await api.get<MySkill[]>('/service-assignee/my-skills');
    return data;
  },

  /** The upazilas a partner travels to. A specialist has none: the call 404s. */
  async myAreas(): Promise<MyServiceArea[]> {
    const { data } = await api.get<MyServiceArea[]>('/partners/me/service-areas');
    return data;
  },

  /** Every sub-service in the catalog, which the skills editor ticks. Public. */
  async catalogSubServices(): Promise<CatalogSubService[]> {
    const { data } = await api.get<CatalogSubService[]>('/service/all');
    return data;
  },

  /** Replaces the whole set of services this worker takes orders for. */
  async saveSkills(serviceIds: string[]): Promise<MySkill[]> {
    const { data } = await api.post<MySkill[]>('/service-assignee/sync-my-skills', { serviceIds });
    return data;
  },

  /** Replaces the whole set of upazilas; the backend checks every pair. */
  async saveAreas(areas: MyServiceArea[]): Promise<MyServiceArea[]> {
    const { data } = await api.put<MyServiceArea[]>('/partners/me/service-areas', { areas });
    return data;
  },

  /**
   * The picked file goes up as it is; the backend saves it under a random
   * name and gives back its link. Only JPG, PNG and WEBP are taken, up to
   * 5 MB, so the picker is told to hand over a small JPEG.
   */
  uploadPhoto: (file: PickedImage) => uploadImage('/uploads/profile-photo', file),

  async completeProfile(body: CompleteProfileRequest): Promise<AppUser> {
    const { data } = await api.patch<AppUser>('/auth/complete-profile', body);
    return data;
  },

  /**
   * Their one address. The backend keeps a list, so an existing default is
   * rewritten rather than a second one added every time they edit the form.
   */
  async saveAddress(addressText: string, existingId?: string): Promise<SavedAddress> {
    if (existingId) {
      const { data } = await api.patch<SavedAddress>(`/user-address/${existingId}`, {
        addressText,
        isDefault: true,
      });
      return data;
    }
    const { data } = await api.post<SavedAddress>('/user-address', {
      addressText,
      isDefault: true,
    });
    return data;
  },
};
