import { Box, Flex, Icon, List, Stack, Text } from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import SCHEMA_DEFINITIONS from 'configs/schema-definitions.json';
import React from 'react';
import { FaBitbucket, FaGithub } from 'react-icons/fa6';
import { SchemaDefinitions } from 'scripts/generate-schema-definitions/types';
import { InfoLabel } from 'src/components/info-label';
import { Link } from 'src/components/link';
import { formatText } from 'src/components/rich-text';
import { FormattedResource } from 'src/utils/api/types';

interface AssociatedDocumentation {
  loading: boolean;
  type?: FormattedResource['@type'];
  mainEntityOfPage?: FormattedResource['mainEntityOfPage'];
  codeRepository?: FormattedResource['codeRepository'];
}

const schema = SCHEMA_DEFINITIONS as SchemaDefinitions;

// The repository's host name, from a URL (with or without a scheme) or an SSH
// remote (`git@github.com:org/repo`).
const getRepoHost = (repo: string) =>
  repo
    .trim()
    .match(/^(?:[a-z][\w+.-]*:\/\/)?(?:[^@/\s]+@)?([^/:\s]+)/i)?.[1]
    ?.toLowerCase() ?? '';

// Matched on the host's labels, so `gitlab.com` isn't GitHub, while enterprise
// hosts (`github.example.org`) still count.
const isHostedOn = (repo: string, name: string) =>
  getRepoHost(repo).split('.').includes(name);

export const isGithubRepo = (repo: string) => isHostedOn(repo, 'github');
export const isBitbucketRepo = (repo: string) => isHostedOn(repo, 'bitbucket');

export const AssociatedDocumentation: React.FC<AssociatedDocumentation> = ({
  loading,
  codeRepository,
  mainEntityOfPage,
  type,
}) => {
  if (!loading && !(mainEntityOfPage || codeRepository || type)) {
    return <></>;
  }
  return (
    <>
      {/* mainEntityOfPage refers to a website for the resource. */}
      {mainEntityOfPage && (
        <Stack gap={1}>
          <InfoLabel
            label={RESOURCES_COPY.sidebar.resourceAccess.websiteLabel}
            fontWeight='medium'
            tooltipProps={{
              content:
                schema?.['mainEntityOfPage']?.description?.[
                  type || 'Dataset'
                ] ?? '',
            }}
          />
          {mainEntityOfPage &&
            (Array.isArray(mainEntityOfPage) ? (
              mainEntityOfPage.map(href => {
                return (
                  <Link
                    key={href}
                    href={href}
                    isExternal
                    wordBreak='break-word'
                  >
                    {href}
                  </Link>
                );
              })
            ) : (
              <Link href={mainEntityOfPage} isExternal wordBreak='break-word'>
                {mainEntityOfPage}
              </Link>
            ))}
        </Stack>
      )}
      {/* Links to the source code of the tool  */}
      {codeRepository && (
        <Flex
          flexDirection='column'
          alignItems='flex-start'
          flexWrap='wrap'
          minW='200px'
          maxW='350px'
          flex={1}
        >
          <InfoLabel
            label={RESOURCES_COPY.sidebar.resourceAccess.codeRepositoryLabel}
            tooltipProps={{
              content:
                schema?.['codeRepository']?.description?.[type || 'Dataset'] ??
                '',
            }}
          />
          <List.Root as='ul' alignItems='center' pl={0}>
            {(Array.isArray(codeRepository)
              ? codeRepository
              : [codeRepository]
            ).map((repo, idx) => {
              return (
                <List.Item
                  key={idx}
                  alignItems='start'
                  display='flex'
                  pb={2}
                  listStyle='none'
                  gap={1}
                >
                  {(isGithubRepo(repo) || isBitbucketRepo(repo)) && (
                    <Icon
                      as={isGithubRepo(repo) ? FaGithub : FaBitbucket}
                      boxSize={4}
                      mt={1}
                    />
                  )}

                  {repo.includes('http') ? (
                    <Link
                      href={repo}
                      isExternal
                      wordBreak='break-word'
                      // Every GitHub link shows the same text, so its
                      // accessible name says which repository it opens.
                      aria-label={
                        isGithubRepo(repo)
                          ? formatText(
                              RESOURCES_COPY.sidebar.resourceAccess.githubLink
                                .ariaLabel,
                              { repo },
                            )
                          : undefined
                      }
                    >
                      {isGithubRepo(repo)
                        ? RESOURCES_COPY.sidebar.resourceAccess.githubLink.label
                        : repo}
                    </Link>
                  ) : (
                    <Text>{repo}</Text>
                  )}
                </List.Item>
              );
            })}
          </List.Root>
        </Flex>
      )}
    </>
  );
};
