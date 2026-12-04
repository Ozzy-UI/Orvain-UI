/**
 * Pagination, tabs, menus, steppers, overlays and onboarding. Keys are `navigation.<component>.<name>`.
 * Each component reads only its own groups (`useMessages(enGroup, …)`), so a
 * component bundles only its own English words.
 */

export const enNavigationPagination = {
  'navigation.pagination.label': 'Pagination',
  'navigation.pagination.page': 'Page {page}',
  'navigation.pagination.previousPage': 'Previous page',
  'navigation.pagination.nextPage': 'Next page',
  'navigation.pagination.firstPage': 'First page',
  'navigation.pagination.lastPage': 'Last page',
  'navigation.pagination.of': 'of',
  'navigation.pagination.rowsPerPage': 'Rows per page',
  'navigation.pagination.rows': '{count} rows',
} as const;

export const enNavigationPager = {
  'navigation.pager.previous': 'Previous',
  'navigation.pager.next': 'Next',
  'navigation.pager.of': 'of {total}',
  'navigation.pager.jumpTo': 'Jump to',
  'navigation.pager.goToPage': 'Go to page',
  'navigation.pager.go': 'Go',
  'navigation.pager.goHere': 'Go, you are on page {page}',
  'navigation.pager.goThere': 'Go to page {page}',
  'navigation.pager.alreadyFirst': 'Already on the first page',
  'navigation.pager.alreadyLast': 'Already on the last page',
  'navigation.pager.pageOfTotal': 'Page {page} of {total}',
  'navigation.pager.records': '{items} {noun}',
  'navigation.pager.showing': 'Showing',
  'navigation.pager.results': 'results',
  'navigation.pager.rows': 'rows',
} as const;

export const enNavigationPagerMore = {
  'navigation.pagerMore.scrubLabel': 'Page',
  'navigation.pagerMore.scrubValue': 'Page {page} of {total}, {noun} {from} to {to}',
  'navigation.pagerMore.fieldLabel': 'Page, 1 to {total}',
  'navigation.pagerMore.pagesRun': 'Pages run {range}',
  'navigation.pagerMore.youAreOn': 'You are on page {page}',
  'navigation.pagerMore.capsuleLabel': 'Page {page} of {total}, jump to page',
  'navigation.pagerMore.jumpToPage': 'Jump to page',
  'navigation.pagerMore.firstUnavailable': 'Previous page, unavailable: this is the first page',
  'navigation.pagerMore.lastUnavailable': 'Next page, unavailable: this is the last page',
  'navigation.pagerMore.thisFirst': 'This is the first page',
  'navigation.pagerMore.thisLast': 'This is the last page',
  'navigation.pagerMore.destName': '{direction}: page {page}, {noun} {from} to {to}, {who}',
  'navigation.pagerMore.nameSpan': '{first} to {last}',
  'navigation.pagerMore.nameList': '{first} – {last}',
  'navigation.pagerMore.loadMore': 'Load {count} more',
  'navigation.pagerMore.allLoaded': 'All {total} loaded',
  'navigation.pagerMore.backToTop': 'Back to top',
  'navigation.pagerMore.loadedSay': '{count} more loaded. Showing 1 to {shown} of {total}.',
  'navigation.pagerMore.goTo': 'Go to…',
  'navigation.pagerMore.goToTitle': 'Go to a page',
  'navigation.pagerMore.searchPages': 'Page number or surname',
  'navigation.pagerMore.noPage': 'No page has “{query}”. Try a surname or a page from 1 to {total}.',
  'navigation.pagerMore.moreMatches': '{count} more pages. Type a number to narrow.',
  'navigation.pagerMore.sortedBy': 'by surname',
  'navigation.pagerMore.rowsPerPage': 'Rows per page',
  'navigation.pagerMore.rowsCount': '{count} rows',
  'navigation.pagerMore.pagesCount': '{count} pages',
  'navigation.pagerMore.moreRows': '{count} more rows on this page',
  'navigation.pagerMore.keptInView': 'Kept {row} in view, now page {page} of {total}',
  'navigation.pagerMore.readingFrom': 'Reading from {row}',
  'navigation.pagerMore.rowsSay': '{rows} rows per page, page {page}',
  'navigation.pagerMore.nextPageTo': 'Next page, page {page}',
  'navigation.pagerMore.nextPage': 'Next page',
  'navigation.pagerMore.backToFirst': 'Back to page 1',
  'navigation.pagerMore.pastEllipsis': 'past the ellipsis',
  'navigation.pagerMore.pageHere': 'Page {page}',
  'navigation.pagerMore.pages': 'Pages',
  'navigation.pagerMore.keyMove': 'move',
  'navigation.pagerMore.keyGo': 'go',
  'navigation.pagerMore.keyPick': 'pick',
  'navigation.pagerMore.keyClose': 'close',
} as const;

export const enNavigationTabNav = {
  'navigation.tabNav.more': 'More',
  'navigation.tabNav.moreLabel': 'More, {count} sections',
  'navigation.tabNav.moreLabelUnread': 'More, {count} sections, {unread} unread',
  'navigation.tabNav.unread': '{count} unread',
  'navigation.tabNav.currentPage': '{label}, current page',
  'navigation.tabNav.menu': 'Menu',
  'navigation.tabNav.menuUnread': 'Menu, {count} unread',
  'navigation.tabNav.switchWorkspace': 'switch workspace',
  'navigation.tabNav.workspaces': 'Workspaces',
  'navigation.tabNav.workspace': 'Workspace',
  'navigation.tabNav.opensInApp': '{label}: opens in the app',
  'navigation.tabNav.newProject': 'New project',
  'navigation.tabNav.sidebarFoldedRail': 'Sidebar folded to the rail',
  'navigation.tabNav.switchingDemo': '{name}: switching workspace (demo)',
  'navigation.tabNav.createWorkspace': 'Create workspace',
  'navigation.tabNav.expandSidebar': 'Expand sidebar',
  'navigation.tabNav.collapseSidebar': 'Collapse sidebar',
  'navigation.tabNav.collapseToIcons': 'Collapse to icons',
  'navigation.tabNav.sidebarFolded': 'Sidebar folded to icons',
  'navigation.tabNav.sidebarExpanded': 'Sidebar expanded',
  'navigation.tabNav.groupOpened': '{label} expanded',
  'navigation.tabNav.groupFolded': '{label} collapsed',
  'navigation.tabNav.account': 'Account',
  'navigation.tabNav.newItem': 'New',
  'navigation.tabNav.pagePreview': 'Preview of {label}',
  'navigation.tabNav.sections': 'Sections',
  'navigation.tabNav.dashboardNav': 'Dashboard',
  'navigation.tabNav.projectNav': 'Project',
  'navigation.tabNav.onThisPage': 'On this page',
  'navigation.tabNav.projectPage': 'Project page',
  'navigation.tabNav.mainNav': 'Main',
  'navigation.tabNav.close': 'Close',
  'navigation.tabNav.navigationSheet': 'Navigation',
  'navigation.tabNav.collapse': 'Collapse',
  'navigation.tabNav.settings': 'Settings',
  'navigation.tabNav.profile': 'Profile',
  'navigation.tabNav.help': 'Help and support',
  'navigation.tabNav.signOut': 'Sign out',
} as const;

export const enNavigationTabBlocks = {
  'navigation.tabBlocks.scale': 'Scale',
  'navigation.tabBlocks.scaleName': '{scale} scale',
  'navigation.tabBlocks.more': 'More',
  'navigation.tabBlocks.moreViews': 'More views',
  'navigation.tabBlocks.moreViewsSelected': 'More views, {view} selected',
  'navigation.tabBlocks.items': 'items',
  'navigation.tabBlocks.optional': '(Optional)',
  'navigation.tabBlocks.close': 'Close',
  'navigation.tabBlocks.approve': 'Approve',
  'navigation.tabBlocks.reopen': 'Reopen',
  'navigation.tabBlocks.closedIt': '{title} closed. Open {open}, in review {review}, closed {closed}.',
  'navigation.tabBlocks.approvedIt': '{title} approved and closed. Open {open}, in review {review}, closed {closed}.',
  'navigation.tabBlocks.reopenedIt': '{title} reopened. Open {open}, in review {review}, closed {closed}.',
  'navigation.tabBlocks.emptyTitle': 'Nothing open',
  'navigation.tabBlocks.emptyBody': 'Every issue in this milestone is in review or closed.',
  'navigation.tabBlocks.moreClosed': 'and {count} more closed this week',
  'navigation.tabBlocks.loaded': '{view} loaded',
  'navigation.tabBlocks.selected': '{view} selected',
  'navigation.tabBlocks.viewName': '{view} view',
  'navigation.tabBlocks.eventsWeek': 'events · last 7 days',
  'navigation.tabBlocks.peopleCommits': 'people · {count} commits',
  'navigation.tabBlocks.commits': '{count} commits',
  'navigation.tabBlocks.progress': 'Milestone progress',
  'navigation.tabBlocks.addTask': 'Add task',
  'navigation.tabBlocks.addTaskTo': 'New task in {status}',
  'navigation.tabBlocks.filter': 'Filter',
  'navigation.tabBlocks.filterTasks': 'Filter tasks',
  'navigation.tabBlocks.filterOpens': 'Opens the filter menu',
  'navigation.tabBlocks.tasks': 'Tasks',
  'navigation.tabBlocks.task': 'Task',
  'navigation.tabBlocks.laneCount': '{status}, {count} tasks',
  'navigation.tabBlocks.laneCountOne': '{status}, 1 task',
  'navigation.tabBlocks.priorityHigh': 'High priority',
  'navigation.tabBlocks.priorityMedium': 'Medium priority',
  'navigation.tabBlocks.priorityLow': 'Low priority',
  'navigation.tabBlocks.statusTodo': 'To do',
  'navigation.tabBlocks.statusDoing': 'Doing',
  'navigation.tabBlocks.statusDone': 'Done',
  'navigation.tabBlocks.today': 'Today',
  'navigation.tabBlocks.timelineLabel': 'Sprint timeline, Monday 9 to Sunday 15 November',
  'navigation.tabBlocks.viewList': 'List',
  'navigation.tabBlocks.viewBoard': 'Board',
  'navigation.tabBlocks.viewTimeline': 'Timeline',
  'navigation.tabBlocks.statusOpen': 'Open',
  'navigation.tabBlocks.statusReview': 'In review',
  'navigation.tabBlocks.statusClosed': 'Closed',
  'navigation.tabBlocks.issues': 'Issues',
  'navigation.tabBlocks.about': 'About',
  'navigation.tabBlocks.viewLabel': 'View',
} as const;

export const enNavigationBanner = {
  'navigation.banner.error': 'Error',
  'navigation.banner.warning': 'Warning',
  'navigation.banner.success': 'Success',
  'navigation.banner.information': 'Information',
  'navigation.banner.feature': 'Feature',
  'navigation.banner.insight': 'Insight',
} as const;

export const enNavigationBreadcrumbs = {
  'navigation.breadcrumbs.label': 'Breadcrumb',
  'navigation.breadcrumbs.expand': 'Show all breadcrumbs',
  'navigation.breadcrumbs.currentPage': 'Current page',
  'navigation.breadcrumbs.menu': '{label} menu',
  'navigation.breadcrumbs.hiddenOne': '1 more breadcrumb',
  'navigation.breadcrumbs.hiddenMany': '{n} more breadcrumbs',
  'navigation.breadcrumbs.hiddenMenu': 'Hidden breadcrumbs',
} as const;

export const enNavigationCarousel = {
  'navigation.carousel.carousel': 'carousel',
  'navigation.carousel.slide': 'slide',
  'navigation.carousel.slideOf': '{current} of {total}',
  'navigation.carousel.slides': '{label} slides',
  'navigation.carousel.status': 'Slide {first} of {total}',
  'navigation.carousel.statusRange': 'Slides {first} to {last} of {total}',
} as const;

export const enNavigationFormSteps = {
  'navigation.formSteps.label': 'Form progress',
} as const;

export const enNavigationTabs = {
  'navigation.tabs.more': 'More',
  'navigation.tabs.navigation': 'Navigation',
  'navigation.tabs.menu': 'Menu',
} as const;

export const enNavigationNavbar = {
  'navigation.navbar.label': 'Main',
  'navigation.navbar.home': 'Home',
  'navigation.navbar.brandHome': '{name} home',
  'navigation.navbar.accountMenu': 'Account menu',
} as const;

export const enNavigationShared = {
  'navigation.shared.openMenu': 'Open menu',
  'navigation.shared.closeMenu': 'Close menu',
  'navigation.shared.getStarted': 'Get started',
  'navigation.shared.quickStart': 'Quick start',
  'navigation.shared.resultOne': '{count} result',
  'navigation.shared.resultOther': '{count} results',
  'navigation.shared.escKey': 'esc',
} as const;

export const enNavigationOnboardingTour = {
  'navigation.onboardingTour.skip': 'Skip tour',
  'navigation.onboardingTour.skipStep': 'Skip step',
} as const;

export const enNavigationPaginationGroup = {
  'navigation.paginationGroup.pageOf': 'Page {current} of {total}',
  'navigation.paginationGroup.lastPageTotal': 'Last page, {total}',
  'navigation.paginationGroup.pageField': 'Page',
  'navigation.paginationGroup.ofTotal': 'of {total}',
  'navigation.paginationGroup.goTo': 'Go to',
  'navigation.paginationGroup.goToPage': 'Go to page:',
  'navigation.paginationGroup.go': 'Go',
  'navigation.paginationGroup.goToPlaceholder': 'E.g. 12',
} as const;

export const enNavigationSpinner = {
  'navigation.spinner.pleaseWait': 'Please wait',
} as const;

export const enNavigationStepIndicator = {
  'navigation.stepIndicator.marker': '{label}, step {current} of {total}',
  'navigation.stepIndicator.markerCompleted': '{label}, step {current} of {total}, completed',
  'navigation.stepIndicator.markerError': '{label}, step {current} of {total}, error',
  'navigation.stepIndicator.srCompleted': ', completed',
  'navigation.stepIndicator.srCurrent': ', current step',
} as const;

export const enNavigationMobileNav = {
  'navigation.mobileNav.label': 'Mobile',
} as const;

export const enNavigationSidebarNav = {
  'navigation.sidebarNav.label': 'Sidebar',
  'navigation.sidebarNav.collapse': 'Collapse sidebar',
  'navigation.sidebarNav.accountMenu': 'Account menu',
} as const;

export const enNavigationStepNav = {
  'navigation.stepNav.finish': 'Finish',
} as const;

export const enNavigationPaginationControls = {
} as const;

export const enNavigationMultiStepWizard = {
} as const;

export const enNavigationOnboardingChecklist = {
  'navigation.onboardingChecklist.progress': '{done} of {total} complete',
} as const;

export const enNavigationWelcomeModal = {
} as const;

export const enNavigationConfirmModal = {
  'navigation.confirmModal.working': 'Working…',
} as const;

export const enNavigationAlertCard = {
  'navigation.alertCard.keepOpen': 'Keep open',
  'navigation.alertCard.countdownOne': 'This message will close in {seconds} second.',
  'navigation.alertCard.countdownOther': 'This message will close in {seconds} seconds.',
} as const;

export const enNavigationCommandMenu = {
  'navigation.commandMenu.label': 'Command menu',
  'navigation.commandMenu.listLabel': 'Commands',
  'navigation.commandMenu.noResultsFor': 'No results for “{query}”',
  'navigation.commandMenu.searchLabel': 'Search commands',
  'navigation.commandMenu.searchPlaceholder': 'Search or jump to',
  'navigation.commandMenu.info': 'Info',
  'navigation.commandMenu.filterResults': 'Filter results',
  'navigation.commandMenu.arrowLeft': 'Left arrow',
  'navigation.commandMenu.arrowRight': 'Right arrow',
  'navigation.commandMenu.arrowUp': 'Up arrow',
  'navigation.commandMenu.arrowDown': 'Down arrow',
  'navigation.commandMenu.hintBack': '{label} back',
  'navigation.commandMenu.hintForward': '{label} forward',
  'navigation.commandMenu.hintUp': '{label} up',
  'navigation.commandMenu.hintDown': '{label} down',
  'navigation.commandMenu.hintKey': '{key} {label}',
} as const;

export const enNavigationCommandPalette = {
  'navigation.commandPalette.placeholder': 'Type a command or search…',
} as const;

export const enNavigationDropdownMenu = {
  'navigation.dropdownMenu.logout': 'Logout',
  'navigation.dropdownMenu.switchAccount': 'Switch account',
  'navigation.dropdownMenu.addAccount': 'Add new account',
  'navigation.dropdownMenu.upgrade': 'Upgrade',
} as const;

export const enNavigationLightbox = {
  'navigation.lightbox.label': 'Image viewer',
} as const;

export const enNavigationMessageMenu = {
  'navigation.messageMenu.label': 'Message actions',
  'navigation.messageMenu.reactions': 'Reactions',
} as const;

export const enNavigationProfileMenu = {
  'navigation.profileMenu.quickActions': 'Quick actions',
} as const;

export const enNavigationAddElementsMenu = {
  'navigation.addElementsMenu.category': 'Category',
  'navigation.addElementsMenu.categoryOf': '{title} category',
} as const;

export const enNavigationContextPopover = {
  'navigation.contextPopover.dontShowAgain': 'Don\'t show it again',
} as const;

export const enNavigationMetricPopover = {
  'navigation.metricPopover.label': 'Data details',
} as const;

export const enNavigationPasswordPopover = {
  'navigation.passwordPopover.label': 'Password requirements',
} as const;

export const enNavigationTourStepImage = {
  'navigation.tourStepImage.learnMore': 'Learn more',
  'navigation.tourStepImage.gotIt': 'Got it',
} as const;

export const enNavigationLinksPopover = {
  'navigation.linksPopover.label': 'Share link',
  'navigation.linksPopover.access': 'Anyone with this link',
  'navigation.linksPopover.menuLabel': 'Link access',
  'navigation.linksPopover.moreOptionsFor': 'More options for {label}',
  'navigation.linksPopover.open': 'Open {label}',
} as const;
