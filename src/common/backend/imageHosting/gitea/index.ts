import Form from './form';
import { ImageHostingServiceMeta } from '../interface';
import Service from './service';

export default (): ImageHostingServiceMeta => {
  return {
    name: 'Gitea',
    icon: 'icons/gitea.png',
    type: 'gitea',
    service: Service,
    form: Form,
    permission: {
      origins: ['<all_urls>'], // often to be self-hosted
    },
  };
};
