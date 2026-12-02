import { useEffect } from 'react';
import { Provider, useSelector } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { store } from '@/app/store';
import { ThemeProvider, useTheme } from '@/components/shared/ThemeProvider';
import { useGetMeQuery } from '@/features/auth/api/authApi';
import { AppRoutes } from '@/routes/AppRoutes';

function AppBootstrap() {
  useGetMeQuery();
  const userTheme = useSelector((state) => state.auth.user?.preferences?.theme);
  const { setTheme } = useTheme();

  useEffect(() => {
    if (userTheme === 'light' || userTheme === 'dark') {
      setTheme(userTheme);
    }
  }, [userTheme, setTheme]);

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <ThemeProvider defaultTheme="light">
        <AppBootstrap />
      </ThemeProvider>
    </Provider>
  );
}
