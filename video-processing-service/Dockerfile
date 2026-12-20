# use an official Node runtime as parent image
FROM node:22 AS builder

# set the working directory in the container to /app
WORKDIR /app

# copy package.json and package-lock.json into the working directory
COPY package*.json ./

# install any needed packages specified in package.json
RUN npm install

# copy app source code into the docker image
COPY . .

# build the app
RUN npm run build 

# prod stage
FROM node:22

# install ffmpeg in the contaner
RUN apt-get update && apt-get install -y ffmpeg

# set working dir
WORKDIR /app

# copy package.json and package-lock.json
COPY package*.json ./

# install only prod dependencies
RUN npm install --only=production

# copy built app from the buildr stage
COPY --from=builder /app/dist ./dist

# make port 3000 available outside this container
EXPOSE 3000

# define the command to run te app using cmd 
CMD ["npm", "run", "serve"]