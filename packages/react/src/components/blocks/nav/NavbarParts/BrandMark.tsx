import { useNavbarEnv } from './context';
import { Avatar } from '../../../Avatar';

/** The brand's mark: the supplied picture, or its initial. */
export function BrandMark() {
  const { content, src } = useNavbarEnv();
  const mark = src(content.brand.image);
  return mark ? <img src={mark} alt="" width={30} height={30} /> : <Avatar size={28} variant="text" name={content.brand.name} />;
}
