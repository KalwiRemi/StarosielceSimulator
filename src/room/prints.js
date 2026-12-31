// The poster wall's prints, straightened out of the reference stills. They are
// loaded up front so the first frame already has them.
import * as THREE from 'three';
import posterUrl from './prints/poster.jpg';
import bannerUrl from './prints/banner.jpg';
import bwUrl from './prints/bw.jpg';
import houseUrl from './prints/house.jpg';
import photoUrl from './prints/photo.jpg';
import iconUrl from './prints/icon.jpg';
import reliefUrl from './prints/icon-relief.jpg';
import smallUrl from './prints/small.jpg';
import certificateUrl from './prints/certificate.jpg';
import landscapeUrl from './prints/landscape.jpg';

const loader = new THREE.TextureLoader();
const load = async (url) => {
  const t = await loader.loadAsync(url);
  t.colorSpace = url === reliefUrl ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

export const [poster, banner, bw, house, photo, icon, relief, small, certificate, landscape] = await Promise.all(
  [posterUrl, bannerUrl, bwUrl, houseUrl, photoUrl, iconUrl, reliefUrl, smallUrl, certificateUrl, landscapeUrl].map(load),
);
