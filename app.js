/**
 * 1. 개별 기술 스택 객체 (상태 + 규칙 검증 + 조건 판단 책임)
 */
class SkillItem {
  #name;
  #category;
  static ALLOWED_CATEGORIES = ["Language", "Tool"];

  constructor(name, category) {
    // [규칙 1] 기술 이름은 비어 있을 수 없음
    if (!name || typeof name !== "string" || name.trim() === "") {
      throw new Error("기술 스택 이름은 비어 있을 수 없습니다.");
    }
    // [규칙 2] 허용된 분류(Language, Tool)만 등록 가능
    if (!SkillItem.ALLOWED_CATEGORIES.includes(category)) {
      throw new Error(`허용되지 않은 분류입니다: ${category}`);
    }

    this.#name = name.trim();
    this.#category = category;
  }

  get name() {
    return this.#name;
  }

  get category() {
    return this.#category;
  }

  matchesCategory(category) {
    if (category === "ALL") return true;
    return this.#category === category;
  }
}

/**
 * 2. 기술 스택 목록 관리 객체 (중복 방지 + 필터링 책임)
 */
class SkillCatalog {
  #skills = [];

  addSkill(skill) {
    if (!(skill instanceof SkillItem)) {
      throw new TypeError("SkillItem 객체만 등록할 수 있습니다.");
    }
    // [규칙 3] 대소문자 구분 없이 중복 기술 등록 차단 (기존 상태 유지)
    const isDuplicate = this.#skills.some(
      (item) => item.name.toLowerCase() === skill.name.toLowerCase()
    );
    if (isDuplicate) {
      throw new Error(`이미 등록된 기술 스택입니다: ${skill.name}`);
    }
    this.#skills.push(skill);
  }

  // 조건 해제('ALL') 시 원래 전체 목록을 새 배열로 복구하여 반환
  getByCategory(category = "ALL") {
    return this.#skills.filter((skill) => skill.matchesCategory(category));
  }

  get count() {
    return this.#skills.length;
  }
}

/**
 * 3. 포트폴리오 섹션 카드 객체 (각 카드의 펼침/접힘 상태 독립 관리 책임)
 */
class PortfolioSection {
  #sectionEl;
  #headerEl;
  #bodyEl;
  #iconEl;
  #isExpanded = true;

  constructor(sectionId) {
    this.#sectionEl = document.getElementById(sectionId);
    this.#headerEl = this.#sectionEl.querySelector(".section-header");
    this.#bodyEl = this.#sectionEl.querySelector(".section-body");
    this.#iconEl = this.#sectionEl.querySelector(".toggle-icon");

    // 제목 영역 클릭 시 자기 자신의 상태만 변경
    this.#headerEl.addEventListener("click", () => this.toggle());
  }

  get isExpanded() {
    return this.#isExpanded;
  }

  toggle() {
    this.#isExpanded = !this.#isExpanded;
    this.#updateUI();
  }

  expand() {
    this.#isExpanded = true;
    this.#updateUI();
  }

  collapse() {
    this.#isExpanded = false;
    this.#updateUI();
  }

  #updateUI() {
    if (this.#isExpanded) {
      this.#bodyEl.classList.remove("hidden");
      this.#headerEl.classList.remove("collapsed");
      this.#iconEl.textContent = "▼ 접기";
    } else {
      this.#bodyEl.classList.add("hidden");
      this.#headerEl.classList.add("collapsed");
      this.#iconEl.textContent = "▶ 펼치기";
    }
  }
}

/**
 * 4. 전체 화면 조율 객체 (객체 간 협력 연결 및 렌더링 담당)
 */
class PortfolioApp {
  #catalog;
  #sections;
  #skillListEl;
  #filterButtons;
  #currentCategory = "ALL";

  constructor(catalog, sections) {
    this.#catalog = catalog;
    this.#sections = sections;
    this.#skillListEl = document.getElementById("skill-list");
    this.#filterButtons = document.querySelectorAll(".filter-btn");

    this.#bindEvents();
    this.renderSkills();
  }

  #bindEvents() {
    // 전체 펼치기 / 접기 버튼 연결
    document.getElementById("expand-all-btn").addEventListener("click", () => {
      this.#sections.forEach((section) => section.expand());
    });

    document.getElementById("collapse-all-btn").addEventListener("click", () => {
      this.#sections.forEach((section) => section.collapse());
    });

    // 기술 스택 필터 버튼 연결
    this.#filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        this.#currentCategory = btn.dataset.category;
        this.#updateFilterButtonUI();
        this.renderSkills();
      });
    });
  }

  #updateFilterButtonUI() {
    this.#filterButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.category === this.#currentCategory);
    });
  }

  renderSkills() {
    const filteredSkills = this.#catalog.getByCategory(this.#currentCategory);
    this.#skillListEl.innerHTML = "";

    // [경계 상황 처리] 해당 분류에 기술이 하나도 없을 경우 안내 문구 출력
    if (filteredSkills.length === 0) {
      const emptyMsg = document.createElement("p");
      emptyMsg.className = "empty-text";
      emptyMsg.textContent = "해당 분류에 등록된 기술 스택이 없습니다.";
      this.#skillListEl.appendChild(emptyMsg);
      return;
    }

    filteredSkills.forEach((skill) => {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = skill.name;
      this.#skillListEl.appendChild(badge);
    });
  }
}

// ==========================================
// 실행 및 초기 데이터 등록
// ==========================================
const skillCatalog = new SkillCatalog();

// 1차 과제에 있던 기존 기술 스택 등록
skillCatalog.addSkill(new SkillItem("Java", "Language"));
skillCatalog.addSkill(new SkillItem("Python", "Language"));
skillCatalog.addSkill(new SkillItem("C / C++", "Language"));
skillCatalog.addSkill(new SkillItem("HTML5 / CSS3", "Tool"));
skillCatalog.addSkill(new SkillItem("Git & GitHub", "Tool"));

// 4개 섹션 객체 독립 생성
const sections = [
  new PortfolioSection("section-about"),
  new PortfolioSection("section-skills"),
  new PortfolioSection("section-goals"),
  new PortfolioSection("section-contact"),
];

// 애플리케이션 시작
const app = new PortfolioApp(skillCatalog, sections);

// ==========================================
// 과제 제출용 동작 확인 테스트 (F12 콘솔에서 확인 가능)
// ==========================================
function runVerificationTests() {
  console.group("=== OOP 포트폴리오 동작 확인 테스트 ===");

  // 1. 정상 동작 및 확장 확인 (새 기술 추가 후 화면 자동 갱신)
  const beforeCount = skillCatalog.count;
  skillCatalog.addSkill(new SkillItem("JavaScript", "Language"));
  app.renderSkills();
  console.log(`[사례 1 - 정상 추가 및 확장] 기술 수: ${beforeCount} -> ${skillCatalog.count}`);

  // 2. 경계·예외 상황 확인 (빈 이름 / 잘못된 분류 거부)
  try {
    new SkillItem("   ", "Language");
  } catch (e) {
    console.log(`[사례 2-1 - 빈 이름 거부 확인] 차단됨: ${e.message}`);
  }

  try {
    new SkillItem("React", "InvalidCategory");
  } catch (e) {
    console.log(`[사례 2-2 - 잘못된 분류 거부 확인] 차단됨: ${e.message}`);
  }

  // 3. 상태 유지 확인 (중복 등록 시 기존 목록 유지)
  const countBeforeDup = skillCatalog.count;
  try {
    skillCatalog.addSkill(new SkillItem("java", "Language"));
  } catch (e) {
    console.log(
      `[사례 3-1 - 중복 등록 차단 및 상태 유지] 차단됨: ${e.message} / 기존 개수 유지: ${skillCatalog.count === countBeforeDup}`
    );
  }

  // 4. 섹션 독립 상태 유지 확인 (0번 섹션만 접었을 때 1번 섹션은 펼침 유지)
  sections[0].collapse();
  console.log(
    `[사례 3-2 - 섹션 독립 상태 유지] 자기소개 펼침=${sections[0].isExpanded}, 기술스택 펼침=${sections[1].isExpanded}`
  );
  sections[0].expand(); // 테스트 후 원상 복구

  // 5. 필터 적용 후 해제('ALL') 시 전체 목록 복구 확인
  const langOnly = skillCatalog.getByCategory("Language");
  const restoredAll = skillCatalog.getByCategory("ALL");
  console.log(
    `[사례 4 - 필터 해제 복구] Language 필터(${langOnly.length}개) -> ALL 해제(${restoredAll.length}개)`
  );

  console.groupEnd();
}

runVerificationTests();
