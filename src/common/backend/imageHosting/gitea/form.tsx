import React, { Fragment } from 'react';
import { FormComponentProps } from '@ant-design/compatible/lib/form';
import { Form } from '@ant-design/compatible';
import '@ant-design/compatible/assets/index.less';
import { Input } from 'antd';

interface Props extends FormComponentProps {
  info: {
    accessToken: string;
    baseUrl: string;
    repo: string;
  };
}

export default ({ form: { getFieldDecorator }, info }: Props) => {
  const initInfo: Partial<Props['info']> = info || {};
  return (
    <Fragment>
      <Form.Item label="baseUrl">
        {getFieldDecorator('baseUrl', {
          initialValue: initInfo.baseUrl,
          rules: [
            {
              required: true,
            },
          ],
        })(<Input placeholder="please input gitea base URL"></Input>)}
      </Form.Item>
      <Form.Item label="accessToken">
        {getFieldDecorator('accessToken', {
          initialValue: initInfo.accessToken,
        })(<Input placeholder="please input upload accessToken."></Input>)}
      </Form.Item>{' '}
      <Form.Item label="repo">
        {getFieldDecorator('repo', {
          initialValue: initInfo.repo,
        })(<Input placeholder="please input upload repo."></Input>)}
      </Form.Item>
    </Fragment>
  );
};
