import type { KeywordCriterion } from "../../types";

function includesAll(...terms: RegExp[]) {
  return new RegExp("^" + terms.map((term) => "(?=[\\s\\S]*(?:" + term.source + "))").join(""), "u");
}

function near(term: RegExp, detail: RegExp) {
  const gap = "[^.?!\\n]{0,45}";
  const first = "(?:" + term.source + ")";
  const second = "(?:" + detail.source + ")";
  return new RegExp(first + gap + second + "|" + second + gap + first, "u");
}

const criterion = (label: string, ...patterns: RegExp[]): KeywordCriterion => ({
  label,
  accepts: patterns.length === 1 ? patterns[0] : includesAll(...patterns),
});

const playfair = "OG ON OF EV VL RB SI IS NV IN TS AD CV";
const cipherPattern = new RegExp(
  "(?<![a-z])" + [...playfair.toLowerCase().replaceAll(" ", "")].join("[\\s,|·/\\-]*") + "(?![a-z])",
  "u",
);

export const screenshotKeywords: Record<string, KeywordCriterion[]> = {
  "PQ-session": [
    criterion("사용자와 시스템 또는 시스템 간의 논리적 연결", /사용자|시스템|통신\s*주체|클라이언트/, /연결|접속|상호\s*작용/),
    criterion("통신이나 사용자 상태를 일정 기간 유지", /상태\s*(?:를\s*)?(?:유지|관리|보존)|(?:상호\s*작용|연결|접속)\s*상태|연결.{0,20}활성화|활성화.{0,12}접속|동일한?\s*(?:사용자|흐름)/),
  ],
  "PQ-owasp2025": [
    criterion("A01 접근 통제 실패", /접근\s*(?:통제|제어)\s*(?:실패|오류)|broken access control/),
    criterion("A02 보안 설정 오류", /보안\s*설정\s*(?:오류|실패|미흡)|security misconfiguration/),
    criterion("A03 소프트웨어 공급망 실패", /소프트웨어\s*공급\s*망\s*(?:실패|오류)|software supply chain failures?/),
    criterion("A04 암호화 실패", /암호화\s*실패|cryptographic failures?/),
    criterion("A05 인젝션", /인젝션|주입\s*(?:공격|취약점)|명령\s*삽입|\binjection\b/),
    criterion("A06 안전하지 않은 설계", /안전하지\s*않은\s*설계|불안전한\s*설계|insecure design/),
    criterion("A07 인증 실패", /인증\s*실패|authentication failures?/),
    criterion("A08 소프트웨어 또는 데이터 무결성 실패", /소프트웨어.{0,12}데이터\s*무결성\s*실패|software or data integrity failures?/),
    criterion("A09 보안 로깅 및 경보 실패", /보안\s*(?:로깅|로그\s*기록).{0,12}(?:경보|알림)\s*실패|security logging (?:and|&) alerting failures?/),
    criterion("A10 예외 상황 처리 미흡", /예외\s*(?:상황|조건)?\s*처리\s*(?:미흡|오류|실패)|mishandling of exceptional conditions/),
  ],
  "PQ-aaa": [
    criterion("인증: 신원 확인", near(/(?:authentication|인증)/, /(?:신원|본인|사용자\s*식별).{0,14}(?:확인|검증|증명)|본인인지를?\s*판단/)),
    criterion("인가: 자원·행위에 대한 권한 결정", near(/(?:authorization|인가)/, /(?:권한|허용\s*범위).{0,14}(?:결정|확인|부여|판단|제어)|(?:접근|수행).{0,14}(?:허락|허용)/)),
    criterion("Accounting: 접속·활동·자원 사용 내역 기록", near(/(?:accounting|어카운팅|감사|계정\s*관리|사용\s*기록)/, /활동|접속|사용(?:\s*내역|\s*량)|로그|\b기록\b|추적/)),
  ],
  "PQ-format": [
    criterion("외부 입력을 형식 문자열로 사용", /외부\s*입력|사용자\s*입력|신뢰할\s*수\s*없는\s*입력/, /형식\s*문자열|포맷\s*스트링/),
    criterion("서식 지정자가 데이터 대신 형식으로 해석됨", /서식\s*지정자|형식\s*지정자|포맷\s*지정자|형식\s*문자/, /해석|처리/),
    criterion("메모리 정보 유출 또는 변조", /메모리.{0,20}(?:읽|노출|유출|변조|덮어|쓰기)|(?:임의|인접)\s*메모리\s*접근/),
  ],
  "PQ-sniff": [
    criterion("네트워크를 지나가는 패킷이나 트래픽", /네트워크|통신\s*경로|전송\s*중|지나가는/, /패킷|트래픽|프레임/),
    criterion("캡처·수집·도청해 내용을 관찰", /캡[처쳐]|수집|도청|가로채|엿보|엿듣|잡아/),
  ],
  "PQ-proxy": [
    criterion("클라이언트 → 서버: HTTP 요청의 전달값 또는 헤더", /요청|클라이언트에서\s*서버|브라우저에서\s*서버/, /파라미터|매개\s*변수|쿼리|요청\s*(?:값|본문|헤더)|쿠키|폼\s*데이터|입력\s*값/),
    criterion("서버 → 클라이언트: HTTP 응답의 본문 또는 헤더", /응답|서버에서\s*클라이언트|서버에서\s*브라우저/, /응답\s*(?:값|본문|헤더)|html|화면|상태\s*코드|콘텐츠|페이지\s*내용/),
  ],
  "PQ-bof": [
    criterion("할당된 버퍼의 용량·경계를 초과하여 기록", /버퍼/, /(?:경계|크기|길이|용량|공간|범위).{0,18}(?:넘|초과|벗어)|초과.{0,12}(?:쓰|기록)/),
    criterion("인접 메모리 손상·덮어쓰기 또는 비정상 동작", /메모리.{0,20}(?:손상|오염|덮어|변조)|충돌|비정상\s*종료|제어\s*흐름\s*(?:변경|탈취|변조)/),
    criterion("대응: 길이·경계 검사, 안전한 메모리 처리 또는 실행 완화", /(?:경계|길이|크기|용량)\s*(?:를\s*)?(?:검사|확인|검증|제한)|안전한\s*(?:함수|메모리\s*처리|언어)|메모리\s*안전|\baslr\b|\bdep\b|\bnx\b|스택\s*카나리/),
  ],
  "PQ-arp": [
    criterion("위조된 ARP 메시지나 응답", /(?:위조|거짓|가짜|조작된|허위).{0,16}\barp\b|\barp\b.{0,16}(?:위조|거짓|가짜|조작|변조)/),
    criterion("ARP 캐시 또는 IP–MAC 대응 관계가 잘못 등록됨", /캐시|대응|매핑|테이블|연결/, /(?:ip.{0,16}mac|mac.{0,16}ip|arp\s*(?:캐시|테이블))/),
    criterion("트래픽이 잘못 전달되어 도청·중간자 개입·통신 장애 가능", /도청|중간자|\bmitm\b|트래픽.{0,16}(?:가로채|탈취|우회|잘못된)|통신\s*(?:장애|차단)/),
  ],
  "PQ-playfair": [
    criterion("같은 행이면 오른쪽 칸", near(/(?:같은\s*행|동일\s*행|같은\s*줄)/, /오른쪽|우측/)),
    criterion("같은 열이면 아래 칸", near(/(?:같은\s*열|동일\s*열|같은\s*세로)/, /아래|하단/)),
    criterion("직사각형에서 각자의 행을 유지하고 열을 교환", /직사각형|서로\s*다른\s*행과\s*열/, /교환|반대쪽\s*꼭짓점|상대(?:방)?의?\s*열|바꿔|바꾸/),
    criterion("13쌍의 암호문이 올바른 순서로 일치", cipherPattern),
  ],
  "PQ-signature": [
    criterion("서로 대응하는 공개키·개인키 쌍", /공개\s*키/, /개인\s*키|비밀\s*키|사설\s*키/, /[쌍짝]|비대칭/),
    criterion("전자서명: 개인키로 메시지 또는 해시에 대한 서명 생성", /메시지|원문|문서|해시|다이제스트/, near(/(?:개인|비밀|사설)\s*키/, /서명.{0,10}(?:생성|만들|작성)|서명한다/)),
    criterion("검증자가 서명자의 공개키로 서명 검증", near(/공개\s*키/, /검증|확인/)),
    criterion("위조 불가", /위조\s*(?:불가|방지|어렵)|위조.{0,12}(?:못|어렵)/),
    criterion("서명자 인증", /서명자\s*(?:인증|확인)|출처\s*인증|서명자의\s*신원/),
    criterion("원문의 변경 탐지 또는 무결성", /변경\s*불가|무결성|변조\s*(?:탐지|감지|확인)/),
    criterion("다른 문서에 서명을 붙여도 검증이 실패하는 문서 결합성", /재사용\s*(?:불가|방지)|문서\s*결합성|다른\s*(?:문서|원문).{0,35}(?:검증\s*실패|검증되지|통과하지)/),
    criterion("부인 방지", /부인\s*(?:방지|봉쇄|불가)|non[\s-]?repudiation/),
  ],
  "PQ-rsa": [
    criterion("두 큰 소수 p, q", /큰\s*(?:서로\s*다른\s*)?소수|소수\s*(?:두\s*개|p\s*와?\s*[,·]?\s*q)|두\s*(?:개의?\s*)?소수/),
    criterion("두 소수의 곱으로 모듈러스 n을 구성", /\bn\s*=\s*p\s*[*×·]?\s*q\b|두\s*소수를?\s*곱|소수의?\s*곱|p\s*와\s*q.{0,14}곱/),
    criterion("공개된 n에서 p와 q를 찾는 소인수분해의 어려움", /소인수\s*분해|인수\s*분해/, /어렵|곤란|힘들|계산량|비용|난해/),
  ],
  "PQ-sso": [
    criterion("여러 서비스가 공통 인증 서버 또는 인증 제공자에 의존", /인증\s*(?:서버|제공자|시스템)|\bidp\b|중앙\s*인증|통합\s*인증/, /여러|다수|연결된|연동된|의존|서비스\s*전체/),
    criterion("중앙 장애가 연동 서비스의 신규 로그인·인증 실패로 확산", /장애|고장|중단|먹통|다운/, /(?:로그인|인증).{0,20}(?:실패|불가|중단|안\s*된|못|수\s*없)|접속.{0,12}(?:불가|못|안\s*된|수\s*없)/),
  ],
  "PQ-des-sbox": [
    criterion("앞뒤 비트를 붙인 6비트 입력 111000", /(?<!\d)111000(?!\d)/),
    criterion("첫·마지막 비트 10₂가 행 2", /행(?:은|이)?\s*[=:]?\s*(?:이진수\s*)?(?:2(?!\d)|10(?:₂|\(2\))?(?!\d))|(?:2|10₂)\s*(?:번\s*)?행/),
    criterion("가운데 1100₂가 열 12", /열(?:은|이)?\s*[=:]?\s*(?:이진수\s*)?(?:12|1100)(?!\d)|(?:12|1100₂)\s*(?:번\s*)?열/),
    criterion("표의 값 3을 4비트로 표현한 출력 0011", /(?<!\d)0011(?!\d)/),
  ],
  "PQ-encrypted-virus": [
    criterion("격리 환경·에뮬레이션으로 분석하거나 실행 중 메모리를 관찰", /격리\s*(?:된\s*)?(?:분석\s*)?환경|샌드\s*박스|에뮬레[이에]션|모의\s*실행|메모리.{0,20}(?:관찰|분석|검사|스캔)/),
    criterion("메모리에 나타난 복호화 코드 또는 복호화 루틴을 탐지", /복호화|복호\s*루틴/, /메모리|루틴|시그니처|탐지|분석/),
    criterion("감염 제거, 격리, 신뢰할 수 있는 원본 복구 등 치료", /감염.{0,16}(?:제거|치료)|(?:파일|원본).{0,20}복구|재설치|(?:감염|의심)\s*파일.{0,10}격리/),
  ],
};
