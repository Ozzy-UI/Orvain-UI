import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/** The brand's mark: the supplied picture, or its initial. */
export function BrandMark() {
  const { content, src } = useNavbarEnv();
  const mark = src(content.brand.image);
  return mark ? <img src={mark} alt="" width={30} height={30} /> : <span className={styles.markFallback}>{content.brand.name.charAt(0)}</span>;
}
