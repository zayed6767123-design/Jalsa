import React, { createContext, useContext } from 'react';
import { MatchRecord, PlayerGroup, PlayerGroupMember } from '../types/game';

export interface SessionContextValue {
  groups: PlayerGroup[];
  activeGroupId: string | null;
  matchHistory: MatchRecord[];
  selectGroup: (groupId: string) => void;
  startWithoutGroup: () => void;
  createGroup: (
    name: string,
    members: PlayerGroupMember[],
    autoSelect?: boolean
  ) => PlayerGroup;
  updateGroupMembers: (groupId: string, members: PlayerGroupMember[]) => void;
  renameGroup: (groupId: string, name: string) => void;
  deleteGroup: (groupId: string) => void;
  recordMatch: (entry: Omit<MatchRecord, 'id' | 'playedAt'>) => void;
  deleteMatch: (matchId: string) => void;
  clearMatchHistory: () => void;
}

const noop = () => {};
const fallbackGroup: PlayerGroup = {
  id: '',
  name: '',
  members: [],
  createdAt: 0,
  updatedAt: 0,
};

const SessionContext = createContext<SessionContextValue>({
  groups: [],
  activeGroupId: null,
  matchHistory: [],
  selectGroup: noop,
  startWithoutGroup: noop,
  createGroup: () => fallbackGroup,
  updateGroupMembers: noop,
  renameGroup: noop,
  deleteGroup: noop,
  recordMatch: noop,
  deleteMatch: noop,
  clearMatchHistory: noop,
});

export const SessionProvider: React.FC<{
  value: SessionContextValue;
  children: React.ReactNode;
}> = ({ value, children }) => (
  <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
);

export function useSession(): SessionContextValue {
  return useContext(SessionContext);
}
