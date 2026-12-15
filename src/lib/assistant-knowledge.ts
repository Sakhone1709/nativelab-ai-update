import 'server-only';
import en from '../../messages/en.json';

/** Public site content only. Proposed company cards and draft articles are excluded. */
export const assistantKnowledge = {
  company: {name:'NativeLab AI / NATIVE AI',description:en.Profiles.company.description},
  contact:{email:en.Home.footer.email,phone:en.Home.footer.phone},
  services:en.Home.features.items,
  architecture:{description:en.Profiles.technology.description,layers:en.Profiles.technology.cards.slice(0,4),qualification:en.Profiles.technology.cardsNote},
  development:en.Home.process.items,
  inquiries:en.Profiles.contact.rows,
  examples:{status:'Illustrative use cases, NOT verified completed client projects.',items:en.Profiles['case-studies'].cards.map(({title,description})=>({title,description}))},
  limitations:'No approved prices, customer names, performance results, certifications, address confirmation, or production deployment guarantees are provided. Company mission/vision copy and editorial articles remain drafts and are excluded. Ask the team to confirm implementation-specific details.'
};
