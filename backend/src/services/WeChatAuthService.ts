import axios from 'axios';
import config from '../config/env';
import logger from '../config/logger';

interface WeChatAccessTokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token: string;
  openid: string;
  scope: string;
  unionid?: string;
}

interface WeChatUserInfo {
  openid: string;
  nickname: string;
  sex: number;
  province: string;
  city: string;
  country: string;
  headimgurl: string;
  privilege: string[];
  unionid?: string;
}

export class WeChatAuthService {
  private appId: string;
  private appSecret: string;

  constructor() {
    this.appId = config.wechat.appId;
    this.appSecret = config.wechat.appSecret;
  }

  /**
   * Get access token from WeChat using authorization code
   */
  async getAccessToken(code: string): Promise<WeChatAccessTokenResponse> {
    try {
      const url = 'https://api.weixin.qq.com/sns/oauth2/access_token';
      const params = {
        appid: this.appId,
        secret: this.appSecret,
        code,
        grant_type: 'authorization_code',
      };

      logger.info('Requesting WeChat access token', { code });

      const response = await axios.get<WeChatAccessTokenResponse>(url, { params });

      if ('errcode' in response.data) {
        const error = response.data as any;
        logger.error('WeChat access token error', { error });
        throw new Error(`WeChat API Error: ${error.errmsg} (${error.errcode})`);
      }

      logger.info('WeChat access token obtained', { openid: response.data.openid });
      return response.data;
    } catch (error) {
      logger.error('Failed to get WeChat access token', { error });
      throw error;
    }
  }

  /**
   * Get user info from WeChat
   */
  async getUserInfo(accessToken: string, openid: string): Promise<WeChatUserInfo> {
    try {
      const url = 'https://api.weixin.qq.com/sns/userinfo';
      const params = {
        access_token: accessToken,
        openid,
        lang: 'zh_CN',
      };

      logger.info('Requesting WeChat user info', { openid });

      const response = await axios.get<WeChatUserInfo>(url, { params });

      if ('errcode' in response.data) {
        const error = response.data as any;
        logger.error('WeChat user info error', { error });
        throw new Error(`WeChat API Error: ${error.errmsg} (${error.errcode})`);
      }

      logger.info('WeChat user info obtained', { openid: response.data.openid });
      return response.data;
    } catch (error) {
      logger.error('Failed to get WeChat user info', { error });
      throw error;
    }
  }

  /**
   * Complete OAuth flow: get access token and user info
   */
  async authenticate(code: string): Promise<WeChatUserInfo> {
    const tokenResponse = await this.getAccessToken(code);
    const userInfo = await this.getUserInfo(tokenResponse.access_token, tokenResponse.openid);
    
    // Add unionid if present in token response
    if (tokenResponse.unionid) {
      userInfo.unionid = tokenResponse.unionid;
    }
    
    return userInfo;
  }
}
