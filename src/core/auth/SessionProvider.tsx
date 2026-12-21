import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../redux/store';
import type { Session } from './session';

const SessionContext = createContext<Session | null>(null);

/** Disponibiliza a sessão para as telas e tenta recuperá-la assim que o app abre. */
export function SessionProvider({ session, children }: { session: Session; children: ReactNode }) {
  useEffect(() => {
    void session.restore();
  }, [session]);

  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

/** Quem está logado (do Redux) e as ações da sessão. */
export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useSession precisa estar dentro de <SessionProvider>.');
  const { status, user } = useSelector((state: RootState) => state.auth);
  return { status, user, ...session };
}
