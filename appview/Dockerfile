# This file uses ../lexicons, so the cwd must be the root of the monorepo
# Package scripts are ignored by default and run at manually-selected steps

FROM node:24-alpine AS development-dependencies-env
COPY ./appview /app
WORKDIR /app
RUN npm ci --ignore-scripts

FROM node:24-alpine AS production-dependencies-env
COPY ./appview/package.json ./appview/package-lock.json /app/
WORKDIR /app
RUN npm ci --omit=dev --ignore-scripts

FROM node:24-alpine AS build-env
COPY ./appview /app/
COPY ./lexicons /lexicons
COPY --from=development-dependencies-env /app/node_modules /app/node_modules
WORKDIR /app
RUN npm run postinstall
RUN npm run build

FROM node:24-alpine
COPY ./appview/package.json ./appview/package-lock.json ./appview/tsconfig.json /app/
COPY --from=production-dependencies-env /app/node_modules /app/node_modules
COPY --from=build-env /app/lexicons /app/lexicons/
COPY --from=build-env /app/src /app/src/
WORKDIR /app
CMD ["npm", "run", "start"]
