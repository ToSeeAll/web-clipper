import { IBasicRequestService } from '@/service/common/request';
import { generateUuid } from '@web-clipper/shared/lib/uuid';
import { RequestHelper } from '@/service/request/common/request';
import { UploadImageRequest, ImageHostingService } from '../interface';
import { BlobToBase64 } from '@/common/blob';
import Container from 'typedi';
import md5 from '@web-clipper/shared/lib/md5';
import { GiteaImageHostingOption } from './type';
import localeService from '@/common/locales';
import { get } from 'lodash';
export default class GiteaImageHostingService implements ImageHostingService {
  private config: GiteaImageHostingOption;

  constructor(config: GiteaImageHostingOption) {
    this.config = config;
  }

  getId = () => {
    return md5(this.config.accessToken);
  };

  uploadImage = async ({ data }: UploadImageRequest) => {
    return this.uploadAsBase64(data);
  };

  uploadImageUrl = async (url: string) => {
    const imageBlob = await Container.get(IBasicRequestService).download(url);
    const imageBase64 = await BlobToBase64(imageBlob);
    return this.uploadAsBase64(imageBase64);
  };

  private generateFilename(prefix = 'prefix') {
    const now = new Date();
    const timestamp = Math.floor(now.getTime() / 1000); // 秒级时间戳
    return `${prefix}_${timestamp}_${generateUuid().replace(/-/g, '').slice(0, 8)}.png`;
  }

  // 月份字符串：2026/1
  private generateFolder(date = new Date()) {
    return `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}`;
  }
  private uploadAsBase64 = async (data: string): Promise<string> => {
    if (!this.config.repo) {
      throw new Error(
        localeService.format({
          id: 'backend.imageHosting.github.repo.errorMessage',
          defaultMessage: 'Please config the gitea imageHosting again.',
        })
      );
    }
    let headers: { Authorization?: string } = {};
    if (this.config.accessToken) {
      headers.Authorization = `token  ${this.config.accessToken}`;
    }
    const request = new RequestHelper({
      request: Container.get(IBasicRequestService),
      headers: headers,
    });
    const [username, repo] = this.config.repo.split('/');

    const fileName = this.generateFilename('web_clipper');
    const folderName = this.generateFolder();
    const uploadUrl = `https://${this.config.baseUrl.replace(/\/+$/, '')}/api/v1/repos/${username}/${repo}/contents/${folderName}/${fileName}`;

    let result = await request.post<{ success: boolean; result: string[] }>(uploadUrl, {
      data: {
        content: data.replace(/^data:image\/(.*);base64,/, ''),
        message: `Upload image "${fileName}" via Web Clipper`,
      },
    });
    const download_url = get(result, 'content.download_url', '');
    return download_url;
  };
}
