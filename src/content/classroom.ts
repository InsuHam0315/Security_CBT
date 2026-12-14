import type { Lesson, Source, TopicId } from '../types';
import { detailedLessons, detailedSlides } from './detailedLessons';
import { finalQuestions } from './final';
import { notes, type Chapter } from './finalNotes';

export type ClassroomSection = Lesson['sections'][number] & { slidePages?: number[] };
export type ClassroomUnit = Pick<Lesson, 'id' | 'topic' | 'title' | 'pptOutline' | 'sources' | 'selfChecks' | 'additionalSections'> & {
  sections: ClassroomSection[];
};

type UnitPlan = [start: number, end: number, title: string];

const unitPlans: Record<Chapter, UnitPlan[]> = {
  5: [
    [4, 20, '시스템 구성과 프로그램 동작'],
    [21, 32, '버퍼 오버플로 공격'],
    [33, 38, '포맷 스트링 공격'],
    [39, 45, '메모리 변조와 소프트웨어 공급망'],
  ],
  6: [
    [4, 9, '악성 코드의 분류와 감염 증상'],
    [10, 18, '바이러스의 유형'],
    [19, 21, '웜과 네트워크 전파'],
    [22, 24, '트로이 목마·PUP·랜섬웨어'],
    [25, 40, '악성 코드 탐지 및 대응'],
  ],
  7: [
    [4, 12, '암호의 개념과 고전 암호'],
    [13, 18, '대칭 암호화 방식'],
    [19, 27, '비대칭 암호화와 키 합의'],
    [28, 32, '해시와 비밀번호 검증'],
  ],
  8: [
    [4, 7, '전자 상거래의 이해'],
    [8, 18, '공개키 기반 구조와 인증서'],
    [19, 27, '전자서명과 전자봉투'],
    [28, 51, '전자 결제와 가상 화폐'],
    [52, 61, '암호화 통신과 콘텐츠 보안'],
  ],
  9: [
    [4, 15, '인증 시스템'],
    [16, 19, '방화벽'],
    [20, 30, '침입 탐지 시스템'],
    [31, 34, '침입 방지 시스템'],
    [35, 36, '통제 및 감시 장비'],
    [37, 61, '기타 보안 솔루션'],
  ],
  10: [
    [4, 10, 'IoT 보안'],
    [11, 18, 'AI에 대한 이해'],
    [19, 25, 'AI의 취약점 유형과 대안'],
    [26, 34, 'AI를 이용한 보안'],
  ],
};

const supplements: Record<Chapter, { start: number; heading: string; body: string[] }> = {
  5: { start: 21, heading: '문자 수와 저장 크기 구분', body: ['종료 널을 포함해 바이트로 계산한다. 10바이트 버퍼에는 ASCII 9자와 종료 널이 들어간다. 같은 글자 수라도 인코딩이 다르면 필요한 공간이 달라질 수 있다.'] },
  6: { start: 25, heading: '감염 시각과 관측 시각 구분', body: ['처음 남은 연결 기록은 조사 시작점이다. 당시의 계정, 프로세스, 파일 기록을 대조해야 하며 이전에 감염됐을 가능성도 고려한다.'] },
  7: { start: 13, heading: 'DES의 한 칸 계산과 라운드 구분', body: ['문제가 S1 표의 출력만 묻는다면 주어진 입력의 바깥 두 비트와 안쪽 네 비트로 행·열을 구하고 4비트 출력을 쓰면 된다. 전체 라운드에서는 여덟 S-Box의 출력을 이어 붙인다.'] },
  8: { start: 19, heading: '서명 검증과 중복 처리 구분', body: ['정상 서명은 문서가 변조됐는지 확인하는 근거다. 이미 처리한 동일 주문이 다시 전달되면 서명이 여전히 유효할 수 있으므로 거래 식별자와 처리 이력을 함께 확인한다.'] },
  9: { start: 4, heading: 'SSO 로그인과 서비스 인가 구분', body: ['중앙 인증은 요청자의 신원을 확인한다. 급여 메뉴처럼 별도 권한이 필요한 기능은 서비스가 자체 정책으로 인가한다. 인증 장애가 기존 세션까지 중단시키는지는 재검증과 만료 정책에 달려 있다.'] },
  10: { start: 26, heading: '경보 건수와 실제 공격 건수 구분', body: ['정밀도의 분모는 전체 경보인 TP+FP, 재현율의 분모는 실제 공격인 TP+FN이다. 정상 비중이 높은 사례에서는 정확도와 함께 두 값을 확인한다.'] },
};

const quickChecks: Record<string, [string, string]> = {
  '6-19': ['웜이 다른 컴퓨터로 퍼지는 데 어떤 특징이 필요한가?', '자체 복제와 네트워크 전파 기능이 필요하다. 숙주 파일에 붙어 복제하는 바이러스와 구분한다.'],
  '8-4': ['결제 메시지에서 금액이 바뀌었다면 어떤 보호 조건이 깨진 것인가?', '무결성이다. 금액을 허가 없이 읽는 경우는 기밀성 문제다.'],
  '9-16': ['외부 사용자의 웹 접속과 앱 서버의 DB 접속을 허용하려면 규칙을 어떻게 나누는가?', '외부에서 웹 서버의 웹 서비스 포트로 가는 통신과 지정된 앱 서버에서 DB 포트로 가는 통신을 따로 허용한다. 나머지 최초 연결은 기본 거부한다.'],
  '9-20': ['방화벽 바깥 센서와 안쪽 센서의 관찰 대상은 어떻게 다른가?', '바깥 센서는 들어오려는 시도를 관찰하고, 안쪽 센서는 방화벽 정책을 통과한 흐름을 관찰한다.'],
  '9-31': ['정상 요청을 인라인 IPS가 막았다면 어떤 오류인가?', '오탐으로 인해 정상 요청이 차단된 사례다. 업무 영향을 확인한 뒤 규칙을 조정하고 검증한다.'],
  '9-35': ['카메라에 찍힌 출입 화면 외에 무엇을 확인해야 하는가?', '카메라의 사각지대, 출입 기록, 영상 시각과 반입 승인 기록을 함께 확인한다.'],
};

const pageCounts: Record<Chapter, number> = { 5: 46, 6: 41, 7: 33, 8: 62, 9: 62, 10: 35 };
export const finalLessonSources: Source[] = notes.map(({ chapter, title }) => ({
  id: `P${chapter}`,
  filename: `${String(chapter).padStart(2, '0')}장_${title}v2.pptx`,
  role: 'primary',
  pages: pageCounts[chapter],
}));

function pageRange(start: number, end: number) {
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

export const finalLessonUnits: ClassroomUnit[] = notes.flatMap(({ chapter }) =>
  unitPlans[chapter].map(([start, end, title], i) => {
    const topic = `T${chapter}` as const;
    const sourceId = `P${chapter}`;
    const supplemental = supplements[chapter];
    const related = finalQuestions.filter(q =>
      q.topic === topic && q.kind === 'essay' && !q.final!.material && q.final!.slides.split(',').some(ref => {
        const [first, last = first] = ref.trim().split('–').map(Number);
        return first >= start && last <= end;
      }),
    );
    const selfChecks = related.slice(0, 3).map(q => ({
      question: q.stem,
      answer: q.modelAnswer!,
      explanation: q.explanation,
    }));
    const quickCheck = quickChecks[`${chapter}-${start}`];
    if (!selfChecks.length && quickCheck) {
      const [question, answer] = quickCheck;
      selfChecks.push({ question, answer, explanation: '' });
    }
    return {
      id: `FL${chapter}-${start}`,
      topic,
      title,
      pptOutline: `${i + 1}. ${title}`,
      sources: [{ sourceId, pages: pageRange(start, end) }],
      sections: detailedLessons[chapter].filter(([first]) => first >= start && first <= end)
        .map(([first, last, heading, ...body]) => ({
          heading, body,
          sources: [{ sourceId, pages: pageRange(first, last) }],
          slidePages: detailedSlides[chapter].filter(page => page >= first && page <= last),
        })),
      additionalSections: supplemental.start === start ? [{ ...supplemental, links: [] }] : [],
      selfChecks,
    };
  }),
);

export function classroomChapterPath(topic: TopicId) {
  return `/lessons/chapter/${topic.startsWith('T') ? topic.slice(1) : topic}`;
}
