# This file uses ../lexicons, so the cwd must be the root of the monorepo
# Package scripts are ignored by default and run at manually-selected steps

FROM node:24-alpine AS development-dependencies-env
COPY ./app-client /app
WORKDIR /app
RUN npm ci --ignore-scripts

FROM node:24-alpine AS production-dependencies-env
COPY ./app-client/package.json ./app-client/package-lock.json /app/
WORKDIR /app
RUN npm ci --omit=dev --ignore-scripts

FROM node:24-alpine AS build-env
COPY ./app-client /app/
COPY ./lexicons /lexicons
COPY --from=development-dependencies-env /app/node_modules /app/node_modules
WORKDIR /app
ARG VITE_CLIENT_ORIGIN
ARG VITE_APPVIEW_ORIGIN
ARG VITE_APPVIEW_DID
ENV VITE_CLIENT_ORIGIN=$VITE_CLIENT_ORIGIN
ENV VITE_APPVIEW_ORIGIN=$VITE_APPVIEW_ORIGIN
ENV VITE_APPVIEW_DID=$VITE_APPVIEW_DID
RUN npm run postinstall
RUN npm run build

FROM node:24-alpine
COPY ./app-client/package.json ./app-client/package-lock.json /app/
COPY --from=production-dependencies-env /app/node_modules /app/node_modules
COPY --from=build-env /app/build /app/build
WORKDIR /app
CMD ["npm", "run", "start"]
