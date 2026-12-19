/* Internal pieces shared by the agent blocks (header, pill, fold toggle, footer, logo stack, ask card, empty line). Not exported from the package. */
export { AgentEmptyLine, type AgentEmptyLineProps } from './AgentEmptyLine';
export { AgentFoldToggle, type AgentFoldToggleProps } from './AgentFoldToggle';
export { AgentPill, type AgentPillProps } from './AgentPill';
export { AgentFooter, type AgentFooterProps } from './AgentFooter';
export {
  AgentHeader,
  type AgentHeaderProps,
  type AgentHeaderKpi,
  type AgentHeaderPillSpec,
  type AgentHeaderNow,
} from './AgentHeader';
export { AgentLogoStack, type AgentLogoStackProps } from './AgentLogoStack';
export {
  AgentAskCard,
  type AgentAskCardProps,
  type AgentAskChoice,
  type AgentAskAnswerMeta,
} from './AgentAskCard';
export { isMac, isSendKey, sendKeyCaps } from './askKeys';
export { useAgentFold } from './useAgentFold';
export { AgentAskRing } from './AgentAskRing';
