// One in-page ad slot below the article. Sensitive pages never mount this island, so the AdSense script is
// never requested there. The provider fails closed without an explicit advertising choice; no services are enabled here.
import { AdSlot, AdsProvider } from '@chirag127/oriz-ads';

export default function PageAds() {
  const env = import.meta.env;
  return (
    <AdsProvider enabled={env.PUBLIC_ADS_ENABLED} client={env.PUBLIC_ADSENSE_CLIENT} routeClass="public" consentRevision={1}>
      <AdSlot slot={env.PUBLIC_ADSENSE_SLOT_INPAGE ?? ''} />
    </AdsProvider>
  );
}
