import { screen } from '@testing-library/react';
import axios from 'axios';
import GLOBAL_COPY from 'configs/content/global.json';
import React from 'react';
import { renderWithClient } from 'src/__tests__/mocks/utils';
import About, { getStaticProps } from 'src/pages/about';

jest.mock('axios', () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

// PageContainer mounts the navigation bar (and its AuthProvider dependency),
// which is irrelevant here — stub it to passthrough wrappers.
jest.mock('src/components/page-container', () => ({
  getPageSeoConfig: () => ({}),
  PageContainer: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  PageContent: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

const mockGet = axios.get as jest.Mock;

// How axios rejects: with a response for HTTP errors, without one when the
// server can't be reached.
const httpError = (status: number, data: unknown) =>
  Object.assign(new Error(`Request failed with status code ${status}`), {
    name: 'AxiosError',
    status,
    response: { status, data },
  });
const networkError = () =>
  Object.assign(new Error('connect ECONNREFUSED 127.0.0.1:1337'), {
    name: 'Error',
  });

const content = {
  name: 'About the portal',
  description: 'Some text',
  subtitle: null,
  createdAt: '',
  updatedAt: '',
  publishedAt: null,
};

const staticProps = () => getStaticProps({} as any);

beforeEach(() => mockGet.mockReset());

describe('About getStaticProps', () => {
  it('passes the content on', async () => {
    mockGet.mockResolvedValue({ data: { data: content } });
    expect(await staticProps()).toEqual({
      props: { data: content, error: null },
    });
  });

  it('reports a Strapi error by its status', async () => {
    mockGet.mockRejectedValue(
      httpError(404, { data: null, error: { status: 404, message: 'Nope' } }),
    );
    expect(await staticProps()).toEqual({
      props: {
        data: null,
        error: { message: 'Request failed with status code 404' },
      },
    });
  });

  it('reports other HTTP errors by their status', async () => {
    mockGet.mockRejectedValue(httpError(502, '<html>Bad gateway</html>'));
    expect(await staticProps()).toEqual({
      props: {
        data: null,
        error: { message: 'Request failed with status code 502' },
      },
    });
  });

  it('returns an error, not data, when Strapi is unreachable', async () => {
    mockGet.mockRejectedValue(networkError());
    expect(await staticProps()).toEqual({
      props: { data: null, error: { message: null } },
    });
  });
});

describe('About error state', () => {
  it('shows the generic server error when there is no message', () => {
    mockGet.mockReturnValue(new Promise(() => {}));
    renderWithClient(<About data={null as any} error={{ message: null }} />);
    expect(
      screen.getByText(GLOBAL_COPY.status.serverError),
    ).toBeInTheDocument();
  });

  it("shows axios's message for a failed client request, without the status glued on", async () => {
    mockGet.mockRejectedValue(httpError(404, { data: null }));
    renderWithClient(<About data={null as any} error={{ message: null }} />);
    expect(
      await screen.findByText('Request failed with status code 404'),
    ).toBeInTheDocument();
    expect(screen.queryByText(/404Request/)).not.toBeInTheDocument();
  });
});
