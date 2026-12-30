import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import geo from '../../../public/geo/gadm41_LKA_1.json';
import { districtPaths } from '@/components/ui/map-utils';
import styles from './cycle.module.css';

const east = districtPaths(geo).filter(district => ['TC', 'BC', 'AP'].includes(district.code));

export default function EasternProvince() {
  return (
    <Link href="/research?view=map&district=TC" className={styles.east} aria-label="View on map — Trincomalee, Eastern Province">
      <svg viewBox="0 0 640 520" aria-hidden="true">
        <g transform="translate(-69 0) scale(.865)">
          <image href="/field/coast.svg" x="130" y="10" width="380" height="590"/>
          {east.map(({ code, d }) => (
            <path key={code} d={d} transform="scale(.25)" fill={code === 'TC' ? '#ffc34d' : '#b89ade'}
              fillRule="evenodd" stroke="#32164f" strokeWidth="4" />
          ))}
        </g>
        <circle cx="243.27" cy="192.03" r="7" fill="#32164f" stroke="#fcfbf9" strokeWidth="2"/>
        <path d="M250 192L334 156H369" stroke="#fcfbf9" strokeWidth="1.5" fill="none"/>
        <text x="382" y="164" fill="#fcfbf9" fontSize="32" fontWeight="630" letterSpacing="-1.3">Trincomalee</text>
        <text x="382" y="199" fill="#eae2f8" fontSize="22">Eastern Province</text>
      </svg>
      <span>View on map <ArrowRight size={18} aria-hidden="true"/></span>
    </Link>
  );
}
