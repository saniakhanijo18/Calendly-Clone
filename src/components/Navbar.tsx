import Link from 'next/link';
import { Calendar, Clock, Users } from 'lucide-react';
import styles from './Navbar.module.css';

export default function Navbar() {
  return (
    <nav className={styles.navbar}>
      <div className={`container ${styles.navContainer}`}>
        <Link href="/" className={styles.logo}>
          <Calendar className={styles.logoIcon} />
          <span>CalendlyClone</span>
        </Link>
        <div className={styles.navLinks}>
          <Link href="/event-types" className={styles.navLink}>
            <Users size={18} />
            Event Types
          </Link>
          <Link href="/availability" className={styles.navLink}>
            <Clock size={18} />
            Availability
          </Link>
        </div>
      </div>
    </nav>
  );
}
