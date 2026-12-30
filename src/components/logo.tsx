export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="300 340 1318 410" role="img" aria-label="Daisu" className={className} style={{ color: 'var(--text)' }}>
      <path fill="#FF6B00" d="M346 349H425A164 179 0 0 1 425 707H395C374 727 349 741 325 743C315 743 311 735 317 728C326 718 332 708 336 697C318 690 306 676 306 657V389A40 40 0 0 1 346 349Z"/>
      <path fill="#6C4DE6" d="M583 357C668 357 737 433 737 532C737 582 721 624 693 654C695 677 703 696 715 713C720 721 715 727 706 726C678 724 654 712 634 693C617 701 600 705 583 705C490 705 428 627 428 531S490 357 583 357Z"/>
      <path fill="#FFB170" d="M508 371A164 179 0 0 1 497 688A155 175 0 0 1 508 371Z"/>
      <g fill="none" stroke="currentColor" strokeWidth="46">
      <path strokeLinejoin="round" d="M838 456H894A94 94 0 0 1 894 644H838Z"/>
      <circle cx="1117" cy="583" r="63" strokeWidth="43"/>
      <path strokeWidth="41" d="M1417 537C1402 524 1387 519 1371 519C1342 519 1328 532 1328 547C1328 568 1350 575 1372 581C1398 588 1416 597 1416 616C1416 637 1398 648 1372 648C1347 648 1330 639 1316 626"/>
      <path d="M1480 510V590A54 54 0 0 0 1588 590V510"/>
      </g>

      <g fill="currentColor">
      <rect x="1158" y="502" width="46" height="163" rx="8"/>
      <rect x="1235" y="502" width="46" height="163" rx="8"/>
      <circle cx="1258" cy="456" r="28"/>
      <rect x="1457" y="502" width="46" height="40" rx="8"/>
      <rect x="1565" y="502" width="46" height="40" rx="8"/></g>
    </svg>
  );
}
