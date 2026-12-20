import { MeridianLoader } from '@/components/LoadingScreen';

export default function RootLoading() {
  return (
    <MeridianLoader
      variant="fullscreen"
      status="Preparing Meridian workspace..."
      delayMs={150}
    />
  );
}
