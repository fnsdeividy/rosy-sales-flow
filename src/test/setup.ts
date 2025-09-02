import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock do localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
global.localStorage = localStorageMock;

// Mock do fetch
global.fetch = vi.fn();

// Mock do console para evitar logs durante testes
global.console = {
  ...console,
  log: vi.fn(),
  debug: vi.fn(),
  info: vi.fn(),
  warn: vi.fn(),
  error: vi.fn(),
};

// Mock do ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock do IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock do matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock do scrollTo
Object.defineProperty(window, 'scrollTo', {
  writable: true,
  value: vi.fn(),
});

// Mock do getComputedStyle
Object.defineProperty(window, 'getComputedStyle', {
  writable: true,
  value: vi.fn(() => ({
    getPropertyValue: vi.fn(),
  })),
});

// Mock do URL.createObjectURL
Object.defineProperty(URL, 'createObjectURL', {
  writable: true,
  value: vi.fn(() => 'mock-url'),
});

// Mock do URL.revokeObjectURL
Object.defineProperty(URL, 'revokeObjectURL', {
  writable: true,
  value: vi.fn(),
});

// Mock do AbortController
global.AbortController = vi.fn().mockImplementation(() => ({
  signal: {
    aborted: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  },
  abort: vi.fn(),
}));

// Mock do AbortSignal.timeout
Object.defineProperty(AbortSignal, 'timeout', {
  writable: true,
  value: vi.fn(() => ({
    aborted: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })),
});

// Configurações globais para testes
beforeEach(() => {
  // Limpar todos os mocks antes de cada teste
  vi.clearAllMocks();

  // Resetar localStorage
  localStorageMock.getItem.mockReturnValue(null);
  localStorageMock.setItem.mockReturnValue(undefined);
  localStorageMock.removeItem.mockReturnValue(undefined);
  localStorageMock.clear.mockReturnValue(undefined);

  // Resetar fetch
  vi.mocked(fetch).mockClear();

  // Resetar console
  vi.mocked(console.log).mockClear();
  vi.mocked(console.error).mockClear();
  vi.mocked(console.warn).mockClear();
});

afterEach(() => {
  // Limpar após cada teste
  vi.clearAllMocks();
});

// Configurações para testes de componentes
export const testUtils = {
  // Função para simular delay
  delay: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),

  // Função para simular evento de mudança
  createChangeEvent: (value: string) => ({
    target: { value },
    currentTarget: { value },
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
  }),

  // Função para simular evento de clique
  createClickEvent: () => ({
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
    currentTarget: {},
    target: {},
  }),

  // Função para simular evento de submit
  createSubmitEvent: () => ({
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
    currentTarget: {},
    target: {},
  }),
};

// Configurações para testes de API
export const apiTestUtils = {
  // Mock de resposta de sucesso
  mockSuccessResponse: (data: any, status = 200) => ({
    ok: true,
    status,
    json: vi.fn().mockResolvedValue(data),
    text: vi.fn().mockResolvedValue(JSON.stringify(data)),
    headers: new Headers(),
  }),

  // Mock de resposta de erro
  mockErrorResponse: (status = 400, message = 'Error') => ({
    ok: false,
    status,
    json: vi.fn().mockResolvedValue({ message }),
    text: vi.fn().mockResolvedValue(JSON.stringify({ message })),
    headers: new Headers(),
  }),

  // Mock de fetch com sucesso
  mockFetchSuccess: (data: any, status = 200) => {
    vi.mocked(fetch).mockResolvedValue(apiTestUtils.mockSuccessResponse(data, status) as any);
  },

  // Mock de fetch com erro
  mockFetchError: (status = 400, message = 'Error') => {
    vi.mocked(fetch).mockResolvedValue(apiTestUtils.mockErrorResponse(status, message) as any);
  },

  // Mock de fetch com exceção
  mockFetchException: (error: Error) => {
    vi.mocked(fetch).mockRejectedValue(error);
  },
};




