import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';

export interface AvProps {
  image?: string | undefined;
  name: string;
  size?: 'sm' | 'lg' | undefined;
  className?: string | undefined;
}

/** A round picture of a person, or their initial when no picture was supplied. */
export function Av({ image, name, size, className }: AvProps) {
  const { src } = useNavbarEnv();
  const url = src(image);
  return (
    <span className={clsx(styles.av, size && styles[size], className)}>
      {url ? <img src={url} alt="" /> : <span className={styles.initial}>{name.trim().charAt(0).toUpperCase()}</span>}
    </span>
  );
}
