import { useEffect } from 'react';
import { useFirebase } from './FirebaseProvider';
import { useAppStore } from '../store';
import { subscribeToProjects, subscribeToTeam } from '../lib/firestore';

export default function FirestoreSync() {
  const { user } = useFirebase();
  const { setProjects, setTeam } = useAppStore();

  useEffect(() => {
    if (!user) return;

    const unsubProjects = subscribeToProjects(user.uid, (projects) => {
      setProjects(projects as any);
    });

    const unsubTeam = subscribeToTeam(user.uid, (team) => {
      setTeam(team as any);
    });

    return () => {
      unsubProjects();
      unsubTeam();
    };
  }, [user, setProjects, setTeam]);

  return null;
}
