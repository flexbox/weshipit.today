// @ts-ignore
import styled, { css } from 'styled-components';
import { hexa, tint } from '~/components/utils';
import { ButtonSize } from './types';

const getPadding = (size: ButtonSize) => {
  switch (size) {
    case 'small':
      return '4px 8px';
    case 'default':
      return '10px 20px';
    case 'large':
      return '14px 28px';
    default: {
      return '10px 20px';
    }
  }
};

const getFontSize = (size: ButtonSize) => {
  switch (size) {
    case 'small':
      return '14px';
    case 'default':
      return '16px';
    case 'large':
      return '28px';
    default: {
      return '16px';
    }
  }
};

const base = css`
  -webkit-appearance: none;
  display: flex;
  flex: none;
  align-self: center;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  font-size: ${(props) => getFontSize(props.size)};
  font-weight: 700;
  white-space: nowrap;
  word-break: keep-all;
  transition: all 0.2s ease-in-out;
  cursor: pointer;
  line-height: 1;
  position: relative;
  text-align: center;
  padding: ${(props) => getPadding(props.size)};
  opacity: ${(props) => (props.disabled ? '0.64' : '1')};
  box-shadow: ${(props) =>
    props.disabled ? 'none' : `0 1px 2px rgba(0,0,0,0.04)`};

  &:disabled {
    cursor: not-allowed;
  }

  &:hover {
    transition: all 0.2s ease-in-out;
    box-shadow: ${(props) =>
      props.disabled ? 'none' : `${(props) => props.theme.shadows.button}`};
  }
`;

export const Button = styled.button`
  ${base}
  border: 1px solid ${(props) => props.theme.border.default};
  color: ${(props) => props.theme.text.secondary};
  background-color: ${(props) => props.theme.bg.secondary};
  background-image: ${(props) =>
    `linear-gradient(to bottom, ${props.theme.bg.secondary}, ${props.theme.bg.primary})`};

  &:hover {
    color: ${(props) => props.theme.text.primary};
  }

  &:active {
    border: 1px solid ${(props) => props.theme.border.opaque};
    background-image: ${(props) =>
      `linear-gradient(to top, ${props.theme.bg.secondary}, ${props.theme.bg.primary})`};
  }

  &:focus {
    box-shadow:
      0 0 0 1px ${(props) => props.theme.bg.primary},
      0 0 0 3px ${(props) => props.theme.border.default};
  }
`;

export const PrimaryButton = styled.button`
  ${base}
  border: 1px solid ${(props) => props.theme.bg.accent};
  color: ${(props) => props.theme.bg.secondary};
  background-color: ${(props) => props.theme.bg.accent};
  background-image: ${(props) =>
    `linear-gradient(to bottom, ${props.theme.bg.accent}, ${props.theme.bg.accent})`};

  &:hover {
    color: ${(props) => props.theme.text.onPrimary};
    background-image: ${(props) =>
      `linear-gradient(to bottom, ${tint(props.theme.bg.accent, 16)}, ${tint(props.theme.bg.accent, 16)})`};
    box-shadow: ${(props) =>
      props.disabled ? 'none' : props.theme.shadows.button};
  }

  &:active {
    border: 1px solid ${(props) => props.theme.bg.accent};
    background-image: ${(props) =>
      `linear-gradient(to top, ${props.theme.bg.accent}, ${props.theme.bg.accent})`};
  }

  &:focus {
    box-shadow:
      0 0 0 1px ${(props) => props.theme.bg.secondary},
      0 0 0 3px ${(props) => hexa(props.theme.bg.accent, 0.16)};
  }
`;
