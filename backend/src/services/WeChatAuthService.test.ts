import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { WeChatAuthService } from './WeChatAuthService';

/**
 * Feature: medical-companion
 * Validates: Requirements 1.2, 1.3, 1.4
 * 
 * Unit tests for WeChat OAuth2.0 login
 */
describe('WeChatAuthService', () => {
  let wechatService: WeChatAuthService;
  let mock: MockAdapter;

  beforeEach(() => {
    wechatService = new WeChatAuthService();
    mock = new MockAdapter(axios);
  });

  afterEach(() => {
    mock.restore();
  });

  describe('getAccessToken', () => {
    it('should successfully get access token with valid code', async () => {
      const mockResponse = {
        access_token: 'mock_access_token',
        expires_in: 7200,
        refresh_token: 'mock_refresh_token',
        openid: 'mock_openid',
        scope: 'snsapi_userinfo',
      };

      mock.onGet('https://api.weixin.qq.com/sns/oauth2/access_token').reply(200, mockResponse);

      const result = await wechatService.getAccessToken('test_code');

      expect(result.access_token).toBe('mock_access_token');
      expect(result.openid).toBe('mock_openid');
      expect(result.expires_in).toBe(7200);
    });

    it('should throw error when WeChat API returns error', async () => {
      const mockError = {
        errcode: 40029,
        errmsg: 'invalid code',
      };

      mock.onGet('https://api.weixin.qq.com/sns/oauth2/access_token').reply(200, mockError);

      await expect(wechatService.getAccessToken('invalid_code')).rejects.toThrow('WeChat API Error');
    });

    it('should handle network errors', async () => {
      mock.onGet('https://api.weixin.qq.com/sns/oauth2/access_token').networkError();

      await expect(wechatService.getAccessToken('test_code')).rejects.toThrow();
    });
  });

  describe('getUserInfo', () => {
    it('should successfully get user info with valid token', async () => {
      const mockUserInfo = {
        openid: 'mock_openid',
        nickname: '测试用户',
        sex: 1,
        province: '北京',
        city: '北京',
        country: '中国',
        headimgurl: 'http://example.com/avatar.jpg',
        privilege: [],
      };

      mock.onGet('https://api.weixin.qq.com/sns/userinfo').reply(200, mockUserInfo);

      const result = await wechatService.getUserInfo('mock_token', 'mock_openid');

      expect(result.openid).toBe('mock_openid');
      expect(result.nickname).toBe('测试用户');
      expect(result.headimgurl).toBe('http://example.com/avatar.jpg');
    });

    it('should throw error when WeChat API returns error', async () => {
      const mockError = {
        errcode: 40001,
        errmsg: 'invalid access_token',
      };

      mock.onGet('https://api.weixin.qq.com/sns/userinfo').reply(200, mockError);

      await expect(wechatService.getUserInfo('invalid_token', 'mock_openid')).rejects.toThrow('WeChat API Error');
    });
  });

  describe('authenticate', () => {
    it('should complete full OAuth flow successfully', async () => {
      const mockTokenResponse = {
        access_token: 'mock_access_token',
        expires_in: 7200,
        refresh_token: 'mock_refresh_token',
        openid: 'mock_openid',
        scope: 'snsapi_userinfo',
        unionid: 'mock_unionid',
      };

      const mockUserInfo = {
        openid: 'mock_openid',
        nickname: '测试用户',
        sex: 1,
        province: '北京',
        city: '北京',
        country: '中国',
        headimgurl: 'http://example.com/avatar.jpg',
        privilege: [],
      };

      mock.onGet('https://api.weixin.qq.com/sns/oauth2/access_token').reply(200, mockTokenResponse);
      mock.onGet('https://api.weixin.qq.com/sns/userinfo').reply(200, mockUserInfo);

      const result = await wechatService.authenticate('test_code');

      expect(result.openid).toBe('mock_openid');
      expect(result.nickname).toBe('测试用户');
      expect(result.unionid).toBe('mock_unionid');
    });

    it('should handle authentication failure gracefully', async () => {
      const mockError = {
        errcode: 40029,
        errmsg: 'invalid code',
      };

      mock.onGet('https://api.weixin.qq.com/sns/oauth2/access_token').reply(200, mockError);

      await expect(wechatService.authenticate('invalid_code')).rejects.toThrow();
    });
  });
});
