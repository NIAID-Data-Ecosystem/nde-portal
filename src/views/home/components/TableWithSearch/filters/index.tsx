import HOME_COPY from 'configs/content/home.json';
import { useMemo } from 'react';
import { CheckboxMenu } from 'src/components/checkbox-list';
import { withAccessDisplayNames } from 'src/utils/formatting/conditionsOfAccessDefinitions';
import {
  getSchemaDefinition,
  getSchemaLabel,
} from 'src/utils/schema-definitions';

import { TableData } from '..';
import { getFilterData, SCHEMA_TYPE } from '../helpers';
import { formatDomainName, formatTypeName } from '../helpers';

const COPY = HOME_COPY.resources.table.filters;

interface TableFiltersProps {
  data: TableData[];
  filters: { name: string; value: string; property: string }[];
  setFilters: React.Dispatch<
    React.SetStateAction<{ name: string; value: string; property: string }[]>
  >;
}

const SHARED_PROPS = {
  buttonProps: { colorPalette: 'gray', flex: 1 },
  colorPalette: 'primary',
  flex: { base: 1, sm: 'unset' },
};

export const Filters = ({ data, filters, setFilters }: TableFiltersProps) => {
  // Data types: ResourceCatalog, Repository
  const types = useMemo(
    () =>
      getFilterData({
        data,
        property: 'type',
        formatName: type => formatTypeName(type),
      }),
    [data],
  );

  // Data domains: data['domain'] field: iid, generalist, other CollectionType
  const domains = useMemo(
    () =>
      getFilterData({
        data,
        property: 'domain',
        formatName: (str: TableData['domain']) =>
          str ? formatDomainName(str).join(', ') : '',
      }),
    [data],
  );

  // Conditions of access, as formatConditionsOfAccess shows them: Open,
  // Controlled, Registered, Embargoed, Varied, Unknown
  const conditionsOfAccess = useMemo(
    () =>
      getFilterData({
        data,
        property: 'conditionsOfAccess',
        formatName: (str: TableData['conditionsOfAccess']) =>
          str ? str?.charAt(0).toUpperCase() + str?.slice(1) : '',
      }),
    [data],
  );

  // Helper function to update filters for a specific property
  const handleFilterChange = (
    property: string,
    newFilters: { name: string; value: string; property: string }[],
  ) => {
    setFilters(prevFilters => {
      // Remove filters for the specific property
      const otherFilters = prevFilters.filter(
        filter => filter.property !== property,
      );
      // Combine other filters with the new ones
      const updatedFilters = [...otherFilters, ...newFilters];
      return updatedFilters;
    });
  };

  return (
    <>
      {/* <!-- Types checkboxes --> */}
      {types.length > 0 && (
        <CheckboxMenu
          id='explore-type'
          label={COPY.type}
          description={getSchemaDefinition('collectionType', {
            type: SCHEMA_TYPE,
          })}
          options={types.sort((a, b) => a.name.localeCompare(b.name))}
          selectedOptions={
            filters.filter(item => item.property === 'type') || []
          }
          handleChange={newFilters => handleFilterChange('type', newFilters)}
          showSelectAll
          {...SHARED_PROPS}
        />
      )}

      {/* <!-- Domains checkboxes --> */}
      {domains.length > 0 && (
        <CheckboxMenu
          id='explore-domain'
          label={getSchemaLabel('genre', {
            type: SCHEMA_TYPE,
            casing: 'title',
          })}
          description={getSchemaDefinition('genre', { type: SCHEMA_TYPE })}
          options={domains.sort((a, b) => a.name.localeCompare(b.name))}
          selectedOptions={
            filters.filter(item => item.property === 'domain') || []
          }
          handleChange={newFilters => handleFilterChange('domain', newFilters)}
          showSelectAll
          {...SHARED_PROPS}
        />
      )}

      {/* <!-- Conditions of Access types checkboxes --> */}
      {conditionsOfAccess.length > 0 && (
        <CheckboxMenu
          id='explore-access'
          label={getSchemaLabel('conditionsOfAccess', {
            type: SCHEMA_TYPE,
            casing: 'title',
          })}
          description={withAccessDisplayNames(
            getSchemaDefinition('conditionsOfAccess', { type: SCHEMA_TYPE }) ??
              '',
          )}
          options={conditionsOfAccess.sort((a, b) =>
            a.name.localeCompare(b.name),
          )}
          selectedOptions={
            filters.filter(item => item.property === 'conditionsOfAccess') || []
          }
          handleChange={newFilters =>
            handleFilterChange('conditionsOfAccess', newFilters)
          }
          showSelectAll
          {...SHARED_PROPS}
        />
      )}
    </>
  );
};
