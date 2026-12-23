export interface VibesPlugAuthor {
  name: string;
  email?: string;
  url?: string;
}

export interface VibesPlugManifest {
  name: string;
  version: string;
  description: string;
  author: string | VibesPlugAuthor;
  license: string;
  platforms: Record<string, Record<string, string>> | undefined;
  pluginRoot: string;
  skillsPath: string;
  agentsPath: string;
  scriptsPath: string;
  mcpServerPath: string;
}

export declare const name: string;
export declare const version: string;
export declare const description: string;
export declare const author: string | VibesPlugAuthor;
export declare const license: string;
export declare const platforms: Record<string, Record<string, string>> | undefined;
export declare const pluginRoot: string;
export declare const skillsPath: string;
export declare const agentsPath: string;
export declare const scriptsPath: string;
export declare const mcpServerPath: string;

declare const vibesPlug: VibesPlugManifest;
export default vibesPlug;
