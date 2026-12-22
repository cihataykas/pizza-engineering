/**
 * One small drawing per topic. `fill` is the soft color behind, `line` the pen.
 * Topics show the idea or its pizza version. Categories show what it runs on:
 * a browser, a phone, a server. Software Engineering is a lab flask.
 */
interface Drawing {
  fill?: string
  line: string
}

const both = (shape: string, line = ''): Drawing => ({ fill: shape, line: shape + line })

export const categoryIcons: Record<string, Drawing> = {
  'software-engineering': both('M9 3H15V8L20.5 19Q21 21 19 21H5Q3 21 3.5 19L9 8Z', 'M7.5 3H16.5M6 14.5H18M10 17.8H10.01M13.5 17.2H13.51'),
  frontend: both('M2.5 4H21.5V20H2.5Z', 'M2.5 8.5H21.5M5.5 6.25H5.51M8.2 6.25H8.21M10.9 6.25H10.91M6 12H12M6 15.5H10M15 12H18V16H15Z'),
  mobile: both('M8.5 2H15.5A2 2 0 0 1 17.5 4V20A2 2 0 0 1 15.5 22H8.5A2 2 0 0 1 6.5 20V4A2 2 0 0 1 8.5 2Z', 'M10.5 4.8H13.5M11 19H13'),
  backend: both('M3 3H21V9H3ZM3 9H21V15H3ZM3 15H21V21H3Z', 'M6.5 6H6.51M6.5 12H6.51M6.5 18H6.51M12 6H17.5M12 12H17.5M12 18H17.5'),
  devops: both('M3 7H21V19H3Z', 'M7.5 7V19M12 7V19M16.5 7V19M8 7L12 3L16 7'),
}

export const icons: Record<string, Drawing> = {
  // Software Engineering
  algorithm: both('M5 3H19V21H5Z', 'M8 7.5H8.01M11 7.5H16M8 12H8.01M11 12H16M8 16.5H8.01M11 16.5H16'),
  'big-o': { fill: 'M4 20Q14 19 19 4V20Z', line: 'M4 3V20H21M4 20Q14 19 19 4M4 20L20 13' },
  'array-linked-list': both('M3 4H21V10H3ZM3 15H8V20H3ZM16 15H21V20H16Z', 'M9 4V10M15 4V10M8 17.5H16M13.5 15L16 17.5L13.5 20'),
  'stack-queue': both('M4 16H20V20H4ZM4 11H20V15H4Z', 'M4 9H20M12 8V2.5M9 5.2L12 2.5L15 5.2'),
  'hash-map': both('M4 9H20L22 20H2Z', 'M12 9V6.5Q15 5.5 14 3.8Q12.5 2 10.5 3.8M9.5 12.5L8.5 17M14.5 12.5L13.5 17M8 13.8H15.5M7.5 15.8H15'),
  'binary-search': both('M10.5 3.5A7 7 0 1 0 10.51 3.5Z', 'M15.6 15.6L21 21M10.5 3.5V17.5M13.3 10.5H15'),
  recursion: both('M3 3H21V21H3Z', 'M7 7H17V17H7ZM10.5 10.5H13.5V13.5H10.5Z'),
  abstraction: both('M4 4H20V20H4Z', 'M12 8A4 4 0 1 0 12.01 8ZM12 12L14.5 9.5'),
  'coupling-cohesion': both('M3 4H10V11H3ZM14 13H21V20H14Z', 'M10 7.5H17.5V13'),
  'dependency-injection': both('M3 9H15V21H3Z', 'M21 3L10 14M10 9.5V14H14.5'),
  testing: both('M9 3H15V9L19.5 18.5Q20 21 17.5 21H6.5Q4 21 4.5 18.5L9 9Z', 'M7.5 3H16.5M9 15.5L11.2 17.7L15.2 13.5'),
  'version-control': both('M6 3A2.2 2.2 0 1 0 6.01 3ZM6 16.6A2.2 2.2 0 1 0 6.01 16.6ZM18 6A2.2 2.2 0 1 0 18.01 6Z', 'M6 7.4V16.6M18 10.4Q18 14.5 6 14.5'),
  debugging: both('M7.5 10A4.5 4.5 0 0 1 16.5 10V15A4.5 4.5 0 0 1 7.5 15Z', 'M12 10V19.5M9 6L7 3.5M15 6L17 3.5M7.5 12H3M16.5 12H21M7.7 16.5L4 19.5M16.3 16.5L20 19.5'),
  'technical-debt': both('M3 17H21L19 21H5ZM5 12.5H19L18 17H6Z', 'M7.5 8H16.5L16 12.5H8ZM12 5V3'),
  // Frontend
  component: both('M9 3H20V16H9Z', 'M4 8V21H15M12.5 7.5H16.5M12.5 11.5H15'),
  props: both('M3 12L12 3H21V12L12 21Z', 'M16.5 7.5H16.51'),
  state: both('M4 8H20V20H4Z', 'M8 8L12 3.5L16 8M10 11.5H14L12 14Q14 14 14 15.6T12 17.2H10'),
  event: both('M6 17V11A6 6 0 0 1 18 11V17Z', 'M4 17H20M10 20.5H14M12 5V3'),
  rendering: both('M4 4H18V9H4Z', 'M18 6.5H21V12H12V15M10.5 15H13.5V21H10.5Z'),
  'form-validation': both('M5 3H19V21H5Z', 'M8.5 7.5H15.5M8.5 11H11.5M10.5 15.5L12.5 17.5L16 13.5'),
  routing: both('M5 4.5H17L20 7L17 9.5H5ZM19 12H8L5 14.5L8 17H19Z', 'M12 2.5V4.5M12 9.5V12M12 17V21.5'),
  'responsive-design': both('M2.5 5H15V15H2.5ZM17.5 9H21.5V19H17.5Z', 'M6 19H12M8.8 15V19'),
  accessibility: both('M12 2.8A2 2 0 1 0 12.01 2.8Z', 'M4 9L12 10.2L20 9M12 10.2V14.5L8 21M12 14.5L16 21'),
  'async-data': { fill: 'M8 21Q9 17 12 16Q15 17 16 21Z', line: 'M6 3H18M6 21H18M7 3Q7 9 12 12Q17 9 17 3M7 21Q7 15 12 12Q17 15 17 21' },
  'lazy-loading': both('M6.5 11A5.5 5.5 0 1 1 17.5 11Z', 'M7.5 11L12 21.5L16.5 11'),
  'infinite-loading': both('M5 3H19V12H5Z', 'M8.5 7.5H15.5M12 15V21.5M9 18.5L12 21.5L15 18.5'),
  'virtual-scrolling': both('M3 7H21V17H3Z', 'M7 12H17M7 3H9M11 3H13M15 3H17M7 21H9M11 21H13M15 21H17'),
  // Mobile
  'native-cross-platform': both('M4 3H10V13H4ZM14 3H20V13H14Z', 'M7 13V17H17V13M12 17V21.5'),
  'app-lifecycle': { fill: 'M4 4H20V12H4Z', line: 'M4 4H20V20H4ZM4 8H20M4 12H20M12 12V14.5' },
  'navigation-stack': both('M12 3L21 8L12 13L3 8Z', 'M3 12L12 17L21 12M3 16L12 21L21 16'),
  'view-recycling': both('M12 9A3 3 0 1 0 12.01 9Z', 'M19 9A8 8 0 0 0 5 8M5 4V8H9M5 15A8 8 0 0 0 19 16M19 20V16H15'),
  'offline-first': { fill: 'M12 16A2 2 0 1 0 12.01 16Z', line: 'M2.5 9.5Q12 2 21.5 9.5M6.5 13.5Q12 9 17.5 13.5M12 18H12.01M4 3.5L20 20.5' },
  'push-notification': both('M6.5 2.5H17.5V21.5H6.5Z', 'M10 13.5V10.5A2 2 0 0 1 14 10.5V13.5M9 13.5H15M12 16.5H12.01'),
  permissions: both('M8 11.5A4.2 4.2 0 1 0 8.01 11.5Z', 'M11 12.7L20 3.5M16 7.5L19 10.5'),
  'app-release': both('M4 14H20V20H4Z', 'M12 16.5V3.5M7.5 8L12 3.5L16.5 8'),
  // Backend
  api: both('M4 15A8 8 0 0 1 20 15Z', 'M2.5 18.5H21.5M12 7V4.5'),
  authentication: both('M5 6H19V20.5H5Z', 'M10 6V3H14V6M12 9A2 2 0 1 0 12.01 9M8.5 17.5Q9 14.8 12 14.8T15.5 17.5'),
  database: { fill: 'M4 6A8 3 0 0 1 20 6V18A8 3 0 0 1 4 18Z', line: 'M4 6A8 3 0 0 1 20 6A8 3 0 0 1 4 6ZM4 6V18A8 3 0 0 0 20 18V6M4 12A8 3 0 0 0 20 12' },
  transaction: { fill: 'M12 8A5 5 0 0 1 12 16A5 5 0 0 1 12 8Z', line: 'M9 7A5 5 0 1 0 9.01 7ZM15 7A5 5 0 1 0 15.01 7Z' },
  cache: both('M3 6.5Q12 1.5 21 6.5L12 21.5Z', 'M9 9H9.01M14.5 9.5H14.51M12 14.5H12.01'),
  concurrency: both('M3 4H13V8H3ZM8 10H20V14H8ZM5 16H15V20H5Z'),
  'race-condition': both('M12 12.5A4 4 0 1 0 12.01 12.5Z', 'M3 4L9 10M9 5.5V10H4.5M21 4L15 10M15 5.5V10H19.5'),
  idempotency: both('M12 3A9 9 0 1 0 12.01 3Z', 'M10 9L12.5 7.2V17M10 17H15'),
  queue: both('M4 5H9V15H4ZM10 5H15V15H10ZM16 5H21V15H16Z', 'M2 5H22M6.5 9V11M12.5 9V11M18.5 9V11'),
  'rate-limiting': both('M4 13H20A8 8 0 0 1 4 13Z', 'M9 6.5A2 2 0 1 0 9.01 6.5M15 4A2 2 0 1 0 15.01 4'),
  pagination: both('M12 6Q8 3.5 3 5V19Q8 17.5 12 20Q16 17.5 21 19V5Q16 3.5 12 6Z', 'M12 6V20'),
  webhook: both('M5 4H9L11 9L8.5 10.5A11 11 0 0 0 13.5 15.5L15 13L20 15V19Q20 20 19 20A16 16 0 0 1 4 5Q4 4 5 4Z', 'M14.5 3.5A6 6 0 0 1 20.5 9.5'),
  websocket: { line: 'M3 8H20M16 4L20 8L16 12M21 16H4M8 12L4 16L8 20' },
  microservices: both('M3 3H9V9H3ZM15 3H21V9H15ZM9 15H15V21H9Z', 'M9 6H15M6.5 9L10.5 15M17.5 9L13.5 15'),
  // DevOps
  container: both('M3 6H21V19H3Z', 'M7 9V16M10.3 9V16M13.6 9V16M17 9V16'),
  'ci-cd': both('M7.5 5H16.5V13H7.5Z', 'M10 9L11.5 10.5L14.2 7.5M5.5 16H18.5A2.5 2.5 0 0 1 18.5 21H5.5A2.5 2.5 0 0 1 5.5 16ZM6 18.5H6.01M12 18.5H12.01M18 18.5H18.01'),
  'canary-rollback': { fill: 'M15 10A5 5 0 0 1 15 20Z', line: 'M4 10H15A5 5 0 0 1 15 20H8M8.5 5.5L4 10L8.5 14.5' },
  secrets: both('M5 11H19V21H5Z', 'M8 11V8A4 4 0 0 1 16 8V11M12 15V17.5'),
  'infrastructure-as-code': both('M3 4.5H21V19.5H3Z', 'M8.5 9L5.8 12L8.5 15M15.5 9L18.2 12L15.5 15M13.2 8L10.8 16'),
  dns: both('M12 21.5Q5 14 5 9.5A7 7 0 0 1 19 9.5Q19 14 12 21.5Z', 'M12 7.2A2.4 2.4 0 1 0 12.01 7.2'),
  cdn: both('M12 3A9 9 0 1 0 12.01 3Z', 'M3 12H21M12 3Q6 12 12 21Q18 12 12 3'),
  'load-balancer': both('M3 15H7.5V20H3ZM9.8 15H14.2V20H9.8ZM16.5 15H21V20H16.5Z', 'M12 3V15M12 8L5.2 15M12 8L18.8 15'),
  autoscaling: both('M4 14H8V20H4ZM10 10H14V20H10ZM16 5H20V20H16Z', 'M4 8L9 3.5M9 7V3.5H5.5'),
  monitoring: both('M9.5 13.5V5.5A2.5 2.5 0 0 1 14.5 5.5V13.5A4.5 4.5 0 1 1 9.5 13.5Z', 'M12 9V17M17.5 5H20.5M17.5 9H19.5'),
  backup: both('M4 4H17L20 7V20H4Z', 'M8 4V9H15V4M7.5 20V14H16.5V20'),
}

export function TopicIcon({ drawing }: { drawing: Drawing | undefined }) {
  if (!drawing) return null
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {drawing.fill && <path className="tint" d={drawing.fill} />}
      <path d={drawing.line} />
    </svg>
  )
}
