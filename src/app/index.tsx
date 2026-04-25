import { Redirect } from 'expo-router';

import { APP_ROUTES } from '@/shared/constants/app-routes';

export default function IndexScreen() {
  return <Redirect href={`/${APP_ROUTES.home}`} />;
}
