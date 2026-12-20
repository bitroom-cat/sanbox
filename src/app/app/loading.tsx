import { MeridianLoader } from '@/components/LoadingScreen';

export default function DashboardRouteLoading() {
  return (
    <MeridianLoader
      variant="contained"
      status="Loading view..."
      delayMs={150}
    />
  );
}
