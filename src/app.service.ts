import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';

interface TokenData {
  access_token: string;
  token_type: 'bearer';
  expires_in: number;
  scope: string;
}

@Injectable()
export class AppService {
  private token: TokenData;
  private tokenExpiresAt = Date.now();

  constructor(
    private config: ConfigService,
    private http: HttpService,
  ) {}

  async getToken(): Promise<TokenData> {
    const now = Date.now();

    if (this.token && now < this.tokenExpiresAt) {
      return this.token;
    }

    const clientId = this.config.get<string>('REDDIT_CLIENT_ID');
    const clientSecret = this.config.get<string>('REDDIT_SECRET_KEY');

    if (!clientId || !clientSecret) throw 'no credentials supplied';

    const body = new URLSearchParams({
      grant_type: 'client_credentials',
    });

    const { data } = await firstValueFrom(
      this.http.post<TokenData>(
        'https://www.reddit.com/api/v1/access_token',
        body.toString(),
        {
          auth: { username: clientId, password: clientSecret },
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      ),
    );

    this.token = data;
    this.tokenExpiresAt = Date.now() + data.expires_in;
    return data;
  }

  async getData(path: string | string[], params?: Record<string, any>) {
    const token = await this.getToken();
    const joined = Array.isArray(path) ? path.join('/') : path;
    const url = `https://oauth.reddit.com/r/${joined.replace(/^\//, '')}`;
    const { data } = await firstValueFrom(
      this.http.get(url, {
        params,
        headers: {
          Authorization: `Bearer ${token.access_token}`,
        },
      }),
    );
    return data;
  }
}
