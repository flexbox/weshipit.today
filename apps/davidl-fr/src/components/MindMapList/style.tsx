import styled from 'styled-components';
import defaultTheme from '~/components/Theme';
import { H6 } from '~/components/Typography';

export const ReadingTime = styled(H6)`
  color: ${(props) => props.theme.text.link};
  margin-top: ${defaultTheme.space[5]};
  font-weight: ${defaultTheme.fontWeights.link};
`;

export const Card = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-template-rows: auto 1fr auto;
  position: relative;
  border-radius: 8px;
  background: ${(props) => props.theme.bg.secondary};
  transition: box-shadow ${(props) => props.theme.animations.default};
  height: 100%;

  &:hover {
    ${ReadingTime} {
      color: ${(props) => props.theme.text.link};
    }
  }

  p {
    margin-top: ${defaultTheme.space[2]};
  }
`;

export const CardImg = styled.img`
  min-height: 170px;
  background-color: ${(props) => props.theme.icon.tertiary};
`;

export const CardContent = styled.div`
  padding: ${defaultTheme.space[4]};
`;
