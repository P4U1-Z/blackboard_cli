import os from 'os';
import path from 'path';
import fs from 'fs';

export const BASE_URL = 'https://kozminski.blackboard.com';
export const LOGIN_URL = `${BASE_URL}/auth-saml/saml/login?apId=_15_1&redirectUrl=${encodeURIComponent(`${BASE_URL}/ultra`)}`;

export const DATA_DIR = path.join(os.homedir(), '.bbcli');
export const SESSION_PATH = path.join(DATA_DIR, 'session.json');
export const DEBUG_DIR = path.join(DATA_DIR, 'debug');

export function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

export function ensureDebugDir() {
  if (!fs.existsSync(DEBUG_DIR)) fs.mkdirSync(DEBUG_DIR, { recursive: true });
}

export function hasSession() {
  return fs.existsSync(SESSION_PATH);
}

export function clearSession() {
  if (fs.existsSync(SESSION_PATH)) fs.unlinkSync(SESSION_PATH);
}
