import * as vscode from 'vscode';
import { Logger } from './logger';
import { ClaudeCodeProvider, LLMMessage, LLMProviderOptions, LLMStreamCallback } from '../providers/claudeCodeProvider';
import { CoreMessage } from 'ai';

// Re-export types for backward compatibility
export type { LLMMessage, LLMProviderOptions, LLMStreamCallback };

export class ClaudeCodeService {
    private provider: ClaudeCodeProvider;
    private outputChannel: vscode.OutputChannel;
    private initializationPromise: Promise<void> | null = null;

    constructor(outputChannel: vscode.OutputChannel) {
        this.outputChannel = outputChannel;
        this.provider = new ClaudeCodeProvider(outputChannel);
        // Initialize provider (waitForInitialization returns boolean, but we just want to trigger init)
        this.initializationPromise = this.provider.waitForInitialization().then(() => {});
    }

    async query(
        prompt?: string,
        conversationHistory?: CoreMessage[],
        options?: Partial<LLMProviderOptions>,
        abortController?: AbortController,
        onMessage?: LLMStreamCallback
    ): Promise<LLMMessage[]> {
        Logger.info('Starting Claude Code query');
        
        try {
            await this.ensureInitialized();
            return await this.provider.query(prompt, conversationHistory, options, abortController, onMessage);
        } catch (error) {
            Logger.error(`Claude Code query failed: ${error}`);
            throw error;
        }
    }

    private async ensureInitialized(): Promise<void> {
        if (this.initializationPromise) {
            await this.initializationPromise;
        }
    }

    get isReady(): boolean {
        return this.provider.isReady();
    }

    async waitForInitialization(): Promise<boolean> {
        try {
            await this.ensureInitialized();
            return this.provider.isReady();
        } catch (error) {
            Logger.error(`Initialization failed: ${error}`);
            return false;
        }
    }

    getWorkingDirectory(): string {
        return this.provider.getWorkingDirectory();
    }

    // Method to refresh configuration and reinitialize if needed
    async refreshApiKey(): Promise<boolean> {
        try {
            return await this.provider.refreshConfiguration();
        } catch (error) {
            Logger.error(`Failed to refresh configuration: ${error}`);
            return false;
        }
    }

    // Method to check if current provider has valid configuration
    async hasApiKey(): Promise<boolean> {
        try {
            return this.provider.hasValidConfiguration();
        } catch (error) {
            Logger.error(`Failed to check provider configuration: ${error}`);
            return false;
        }
    }

    // Method to detect if an error is related to authentication
    public isApiKeyAuthError(errorMessage: string): boolean {
        return this.provider.isAuthError(errorMessage);
    }

    // Method to get current provider information
    async getProviderInfo(): Promise<{ name: string; type: 'api' | 'binary' }> {
        try {
            return {
                name: this.provider.getProviderName(),
                type: this.provider.getProviderType()
            };
        } catch (error) {
            Logger.error(`Failed to get provider info: ${error}`);
            return { name: 'Unknown', type: 'api' };
        }
    }

    // Method to get current configuration for debugging
    async debugProviderConfig(): Promise<void> {
        try {
            const config = vscode.workspace.getConfiguration('superdesign');
            const providerType = config.get<string>('aiModelProvider');
            Logger.info(`Current AI Model provider setting: ${providerType}`);
            
            const providerInfo = await this.getProviderInfo();
            Logger.info(`Active provider: ${providerInfo.name} (${providerInfo.type})`);
            
            const hasValidConfig = await this.hasApiKey();
            Logger.info(`Provider has valid configuration: ${hasValidConfig}`);
        } catch (error) {
            Logger.error(`Failed to debug provider config: ${error}`);
        }
    }
} 