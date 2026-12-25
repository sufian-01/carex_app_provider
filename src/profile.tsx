import { createContext, useContext } from 'react';
import { Profile } from './lib/types';

interface Ctx { profile: Profile; reload: () => Promise<void> }
export const ProfileCtx = createContext<Ctx>(null as unknown as Ctx);
export const useProfile = () => useContext(ProfileCtx);
