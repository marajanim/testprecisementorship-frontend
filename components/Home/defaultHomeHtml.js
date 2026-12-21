// The home page body as it was built in code, written as HTML.
// Admin > Site > Home page HTML starts from this, and the site uses it while that field is empty.
//
// Class names from components/Home/Home.module.css (hero, section, container, heading, ...)
// are written plainly; the page swaps them for the real module class names.
// <div data-section="..."></div> marks where a live section renders (see HOME_SECTIONS).

const icon = (paths) =>
  `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`

const ARROW_UP_RIGHT = icon('<line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline>')
const ARROW_RIGHT = icon('<line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>')
const BOOK_OPEN = icon(
  '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>'
)
const TARGET = icon('<circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle>')
const USERS = icon(
  '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>'
)

const batchLink = (id) => `      <a class="batchLink" href="/courses?batch=${id}">HSC ${id}${ARROW_UP_RIGHT}</a>`

export const DEFAULT_HOME_HTML = `<section class="hero">
  <div class="heroInner">
    <div class="heroText">
      <span class="eyebrow"><span></span> শেখা থেকে স্বপ্নপূরণ</span>
      <h1>স্বপ্ন তোমার।<br />পথচলায় <em>আমরা।</em></h1>
      <p class="heroLead">HSC থেকে অ্যাডমিশন—সঠিক প্রস্তুতি, অভিজ্ঞ মেন্টর আর নিজের লক্ষ্যে এগিয়ে যাওয়ার আত্মবিশ্বাস।</p>
      <div class="heroActions">
        <a class="primaryLink" href="/courses">তোমার কোর্স খুঁজে নাও ${ARROW_UP_RIGHT}</a>
        <a class="textLink" href="#why-precise">কেন Precise? ${ARROW_RIGHT}</a>
      </div>

      <p class="batchLabel" id="hero-batch-label">তোমার ব্যাচ বেছে নাও</p>
      <div class="batchLinks" aria-labelledby="hero-batch-label">
${['25', '26', '27', '28'].map(batchLink).join('\n')}
      </div>
      <a class="heroMore" href="/courses?batch=other">অন্যান্য কোর্স দেখো</a>
    </div>

    <div class="heroVisual">
      <div class="visualHeader"><span class="liveDot"></span> YOUR NEXT CHAPTER STARTS HERE <span>↗</span></div>
      <div class="heroBanner">
        <div data-section="banner"></div>
      </div>
      <div class="visualFooter">
        <span class="visualIcon">${TARGET}</span>
        <div><strong>তোমার লক্ষ্য, তোমার প্রস্তুতি</strong><p>প্রতিটি ধাপে মেন্টরশিপের সাথে</p></div>
        ${ARROW_UP_RIGHT}
      </div>
    </div>
  </div>

  <dl class="statsInner" aria-label="Precise Mentorship in numbers">
    <div class="stat"><dd>3,000+</dd><dt>Video tutorials</dt></div>
    <div class="stat"><dd>5,000+</dd><dt>Quizzes</dt></div>
    <div class="stat"><dd>20+</dd><dt>Mentors</dt></div>
    <div class="stat"><dd>2,000+</dd><dt>Students</dt></div>
  </dl>
</section>

<section class="benefits" id="why-precise" aria-label="Why Precise Mentorship">
  <div class="container">
    <div class="benefit"><span>${BOOK_OPEN}</span><div><h2>বোঝার মতো করে শেখা</h2><p>রেকর্ডেড ক্লাস ও অনুশীলনে গড়ে তোলো শক্ত ভিত্তি।</p></div></div>
    <div class="benefit"><span>${TARGET}</span><div><h2>লক্ষ্য অনুযায়ী প্রস্তুতি</h2><p>নিজের ব্যাচ ও স্বপ্নের পথ অনুযায়ী বেছে নাও কোর্স।</p></div></div>
    <div class="benefit"><span>${USERS}</span><div><h2>পাশে থাকুক মেন্টর</h2><p>প্রস্তুতির পুরো জার্নিতে এগিয়ে চলো সঠিক দিকনির্দেশনায়।</p></div></div>
  </div>
</section>

<div data-section="courses"></div>

<div data-section="announcements"></div>

<div data-section="testimonials"></div>

<section class="section">
  <div class="container">
    <div class="about">
      <div>
        <p class="equation">০ × ১০০ = ০</p>
        <h2 class="heading">শুরু করো তোমার জার্নি এখনি</h2>
        <div class="aboutText">
          <p>ঢাকা থেকে পঞ্চগড়ের বাসের স্পীড কত বাড়ালে আমরা কক্সবাজার পৌছাতে পারব বলো ত?</p>
          <p>০ এর সাথে কত গুণ করলে ১০০ হবে বলো ত?</p>
          <p>তুমি যদি রাইট ট্র‍্যাকে না থাকো তোমার পরিশ্রম যতগুণ ই বাড়াও ০*১০০=০ আসে।</p>
          <p>প্রতি বছর হাজারো ভর্তিযোদ্ধা চোখের নিচে কালি নিয়ে, মায়ের চোখের কান্না নিয়ে, বাবার ক্লান্ত বিষন্ন মুখ নিয়ে এই স্বপ্নভংগ এর মিছিলে অসহায় আত্নসমর্পণ করে..</p>
          <p>স্বপ্নযোদ্ধাদের রাইট ট্র‍্যাকে নিয়ে এসে প্রিসাইজলি প্রিপারেশন এ নিয়ে এসে, জার্নি জুড়ে মেন্টরশীপ এর মধ্যে রেখে আমরা একসাথে তৈরী করেছি</p>
          <details>
            <summary class="seeMore">See more</summary>
            <p class="fw-bold">কোথাও চান্স পাচ্ছিনা থেকে একজন রিচিতার 25 দিনে জাবি 40 তম হবার গল্প 🔥</p>
            <p class="fw-bold">কোথাও চান্স পাচ্ছিনা থেকে একজন নাঈমের এক মাসের জার্নিতে জাবিতে ৮ ম হবার গল্প 🔥</p>
            <p class="fw-bold">ঢাকায় স্বপ্ন নিয়ে আসা কিন্ত হাজারো পথে বারবার কনফিউজড হবার হাত থেকে বেচে একজন আনাসের গল্প যে ঢাবি ২৫ তম হয়ে বলল "ভাইয়া আমার ২৫ তম হবার পিছনে ৯০% হাত আপনার "🔥</p>
            <p>একসাথে তৈরী করেছি এমন সব অবাক করা বিজয় গল্প যার লাইনে লাইনে শব্দে শব্দে তুমি শক্তি পাবে 🔥❤</p>
            <p>স্বপ্ন টাকে করে নিতে পারবে অনেক অনেক আপন ❤️ স্বপ্ন যত আপন স্বপ্নযুদ্ধের পরিশ্রম করা ততই সহজ ❤️</p>
            <p>ক্লিক করে দেখে নেও অনেক অনেক শক্তিশালী এই স্বপ্নযুদ্ধের বিজয় গল্প গুলো 🔥❤️</p>
            <a href="https://m.facebook.com/groups/precisementorship" target="_blank" rel="noopener noreferrer" class="default-btn">Gift to My Mentor</a>
          </details>
          <div class="mt-3">
            <a class="primaryLink" href="/courses">সব কোর্স দেখো</a>
          </div>
        </div>
      </div>

      <div class="aboutVideo">
        <div data-section="videos"></div>
      </div>
    </div>
  </div>
</section>
`
