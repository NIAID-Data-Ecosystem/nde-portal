import { getCreatorName } from './creator-names';

// Real `creator` names from the API (2026-12-30).
describe('getCreatorName', () => {
  it.each([
    // Phone lines
    'Call 1-877-CTLILLY (1-877-285-4559) or 1-317-615-4559 Mon - Fri 9 AM - 5 PM Eastern time (UTC/GMT - 5 hours, EST)',
    'Pfizer CT.gov Call Center',
    'Global Medical Information 800-633-9110',
    // Job titles
    'Medical Director',
    'Medical Director, Clinical Science',
    'Medical Monitor, MD',
    'Sr. VP Clinical Science',
    'VP Biological Sciences',
    'Professor, Diabetes and Endocrine Division',
    'Bayer Study Director',
    'AstraZeneca Japan Medical Director, MD',
    // Contact points and departments
    'Use Central Contact',
    'Email contact via H. Lundbeck A/S',
    'Clinical Sciences & Operations',
    'Clinical Transparency (dept. 1452)',
    'Department of (Neuro) Urology',
    'Clinical Trials',
    // Nothing but a degree, or nothing
    'MD',
    '',
  ])('hides "%s"', name => {
    expect(getCreatorName(name)).toBeNull();
  });

  it.each([
    'Maria Mori Brooks',
    'Bernard Chaitman, MD',
    'Dianna M. Milewicz, M.D. Ph.D.',
    'Kjell Larsson, Professor',
    'Takeshi Fuji, Director',
    'Prof. Dr. Fridoon Jawad Ahmad',
    'GSK Clinical Trials',
    'Janssen Research & Development, LLC Clinical Trial',
    'Novartis',
    'ClinGen',
    'UniProt Consortium',
    'La Jolla Institute for Immunology',
    'Ivane Beritashvili Center of Experimental Biomedicine',
    'Office of Cyber Infrastructure and Computational Biology',
  ])('shows "%s"', name => {
    expect(getCreatorName(name)).toBe(name);
  });

  it("drops a phone number after a person's name", () => {
    expect(getCreatorName('Rie Ikeda, 81364172200')).toBe('Rie Ikeda');
    expect(getCreatorName('Mireia canals, (+34) 93 404 58 77')).toBe(
      'Mireia canals',
    );
  });
});
