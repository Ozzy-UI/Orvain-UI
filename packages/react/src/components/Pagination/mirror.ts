// The RTL mirror class of IconBase, in its own module: Pagination imports PaginationPlain,
// whose FlatButton and BareInput load IconBase's CSS first; importing the class map in
// Pagination itself would make that CSS also wait for theirs (a CSS order cycle).
import mirror from '@orvain/styles/components/Icon/IconBase.module.css';

export const mirrorRtl: string = mirror.mirrorRtl;
