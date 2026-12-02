import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPublicMenu } from '../features/menu/menuSlice';

export function useMenu() {
  const dispatch = useDispatch();
  const { items: menuItems, categories, status, error } = useSelector((state) => state.menu);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchPublicMenu());
  }, [dispatch, status]);

  return {
    menuItems,
    categories: [{ id: 'all', name: 'All Items', description: 'Complete menu' }, ...categories],
    loading: status === 'loading',
    error,
    refreshMenu: () => dispatch(fetchPublicMenu())
  };
}
