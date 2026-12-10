import { toSentenceCase, toTitleCase } from '../formatCase';

describe('toTitleCase', () => {
  it.each([
    ['Conditions Of Access', 'Conditions of Access'],
    ['Pathogen species', 'Pathogen Species'],
    ['Example Of Work', 'Example of Work'],
    ['available on device', 'Available on Device'],
    [
      'Time point when the sample was collected',
      'Time Point When the Sample Was Collected',
    ],
    ['Record-level', 'Record-level'],
  ])('%s -> %s', (input, expected) => {
    expect(toTitleCase(input)).toBe(expected);
  });

  it('capitalizes minor words at the start and end', () => {
    expect(toTitleCase('of the people')).toBe('Of the People');
    expect(toTitleCase('what it is for')).toBe('What It Is For');
  });

  it.each([
    ['API Available', 'API Available'],
    ['ClinicalTrials.gov ID', 'ClinicalTrials.gov ID'],
    ['PubMed ID', 'PubMed ID'],
    ['NIAID funded', 'NIAID Funded'],
    ['SDPublisher', 'SDPublisher'],
  ])('keeps words with an inner capital: %s -> %s', (input, expected) => {
    expect(toTitleCase(input)).toBe(expected);
  });

  it('normalizes whitespace', () => {
    expect(toTitleCase('  Host   Species ')).toBe('Host Species');
  });
});

describe('toSentenceCase', () => {
  it.each([
    ['Conditions Of Access', 'Conditions of access'],
    ['Host Species', 'Host species'],
    ['measurement technique', 'Measurement technique'],
    ['API Available', 'API available'],
    ['ClinicalTrials.gov ID', 'ClinicalTrials.gov ID'],
  ])('%s -> %s', (input, expected) => {
    expect(toSentenceCase(input)).toBe(expected);
  });
});
