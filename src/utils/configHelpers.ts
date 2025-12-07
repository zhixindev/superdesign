import * as vscode from 'vscode';

// Provider-specific API key and URL mappings
const PROVIDER_CONFIG_MAP: Record<string, { 
    apiKey: string[]; 
    baseUrl: string[]; 
    defaultBaseUrl?: string;
}> = {
    anthropic: {
        apiKey: ['SUPERDESIGN_API_KEY', 'SUPERDESIGN_ANTHROPIC_API_KEY', 'ANTHROPIC_API_KEY'],
        baseUrl: ['SUPERDESIGN_BASE_URL', 'SUPERDESIGN_ANTHROPIC_URL', 'ANTHROPIC_BASE_URL'],
        defaultBaseUrl: 'https://api.anthropic.com/v1'
    },
    openai: {
        apiKey: ['SUPERDESIGN_API_KEY', 'SUPERDESIGN_OPENAI_API_KEY', 'OPENAI_API_KEY'],
        baseUrl: ['SUPERDESIGN_BASE_URL', 'SUPERDESIGN_OPENAI_URL', 'OPENAI_BASE_URL'],
        defaultBaseUrl: 'https://api.openai.com/v1'
    },
    openrouter: {
        apiKey: ['SUPERDESIGN_API_KEY', 'SUPERDESIGN_OPENROUTER_API_KEY', 'OPENROUTER_API_KEY'],
        baseUrl: ['SUPERDESIGN_BASE_URL', 'SUPERDESIGN_OPENROUTER_URL', 'OPENROUTER_BASE_URL'],
        defaultBaseUrl: 'https://openrouter.ai/api/v1'
    }
};

/**
 * Get API key for a specific provider
 * @param provider - Provider name: 'anthropic', 'openai', or 'openrouter'
 * @param config - Optional VSCode configuration
 * @returns API key or undefined
 */
export function getProviderApiKey(
    provider: string,
    config?: vscode.WorkspaceConfiguration
): string | undefined {
    const providerConfig = PROVIDER_CONFIG_MAP[provider];
    if (!providerConfig) {
        return undefined;
    }

    // Check environment variables first (unified then provider-specific)
    for (const envKey of providerConfig.apiKey) {
        const envValue = process.env[envKey];
        if (envValue && envValue.trim().length > 0) {
            return envValue.trim();
        }
    }

    // Check unified config key
    const configuration = config ?? vscode.workspace.getConfiguration('superdesign');
    const unifiedApiKey = configuration.get<string>('apiKey');
    if (unifiedApiKey && unifiedApiKey.trim().length > 0) {
        return unifiedApiKey.trim();
    }

    return undefined;
}

/**
 * Get base URL for a specific provider
 * @param provider - Provider name: 'anthropic', 'openai', or 'openrouter'
 * @param config - Optional VSCode configuration
 * @returns Base URL (returns default if not configured, or undefined for providers without default)
 */
export function getProviderBaseUrl(
    provider: string,
    config?: vscode.WorkspaceConfiguration
): string | undefined {
    const providerConfig = PROVIDER_CONFIG_MAP[provider];
    if (!providerConfig) {
        return undefined;
    }

    // Check environment variables first (unified then provider-specific)
    if (providerConfig.baseUrl.length > 0) {
        for (const envKey of providerConfig.baseUrl) {
            const envValue = process.env[envKey];
            if (envValue && envValue.trim().length > 0) {
                return envValue.trim();
            }
        }
    }

    // Check unified config key
    const configuration = config ?? vscode.workspace.getConfiguration('superdesign');
    const unifiedBaseUrl = configuration.get<string>('baseUrl');
    if (unifiedBaseUrl && unifiedBaseUrl.trim().length > 0) {
        return unifiedBaseUrl.trim();
    }

    // Return default base URL if available
    return providerConfig.defaultBaseUrl;
}

/**
 * Get default base URL for a specific provider
 * @param provider - Provider name: 'anthropic', 'openai', or 'openrouter'
 * @returns Default base URL or undefined
 */
export function getProviderDefaultBaseUrl(
    provider: 'anthropic' | 'openai' | 'openrouter'
): string | undefined {
    const providerConfig = PROVIDER_CONFIG_MAP[provider];
    return providerConfig?.defaultBaseUrl;
}

/**
 * Validate base URL format
 * @param url - URL to validate
 * @returns true if valid, false otherwise
 */
export function validateBaseUrl(url: string | undefined): boolean {
    if (!url) {
        return false;
    }
    return url.startsWith('http://') || url.startsWith('https://');
}
