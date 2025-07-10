// components/services/FAQ.tsx
export default function FAQ() {
  const faqs = [
    {
      q: 'Why not just use Instagram or Facebook?',
      a: "Social media is useful, but it’s not built for your business. A standalone site makes you look more professional and helps customers find what they need quickly, without distractions."
    },
    {
      q: 'Why a microsite instead of a full website?',
      a: "Most small businesses don’t need 10 pages and a blog. Our one-page sites are simple, mobile-friendly and fast to load."
    },
    {
      q: 'How much does it cost?',
      a: "There's a €300 once-off build fee and €25 monthly fee for maintenance. (~£170 / $215 setup, ~£21 / $27 monthly)"
    },
    {
      q: 'Why is there a monthly fee?',
      a: "Your monthly fee covers hosting, domain, security updates, and unlimited small changes. No hidden charges."
    },
    {
      q: 'What do I need to send you?',
      a: "Just your business details, any photos or branding you have, and your preferences. We’ll handle the rest."
    },
    {
      q: 'How long does it take?',
      a: "Usually under 7 days from when you send your info. Often quicker."
    },
    {
      q: 'Can I update the site later?',
      a: "Yes - your monthly plan includes unlimited small updates. Bigger changes can be quoted separately."
    },
  ];

  return (
    <section className="max-w-xl mx-auto mb-16">
      <h2 className="text-2xl font-semibold mb-6">Frequently Asked Questions</h2>
      <div className="space-y-8 text-white/80">
        {faqs.map(({ q, a }) => (
          <div key={q}>
            <h3 className="font-semibold text-white mb-1">{q}</h3>
            <p>{a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
