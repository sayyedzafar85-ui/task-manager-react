import { useEffect } from 'react';
import { taskApi } from '../api';

// Loads the page data, asks the Django service to flag past-due tasks,
// and reloads if any task changed to OVERDUE in the meantime.
export default function useOverdueSync(load) {
  useEffect(() => {
    let active = true;

    load();
    taskApi.syncOverdue().then((changed) => {
      if (active && changed > 0) load();
    });

    return () => {
      active = false;
    };
  }, [load]);
}
