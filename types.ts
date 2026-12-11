export type Photo = { id:string; name:string; url:string; file?:File };
export type MuseumConfig = {
  recipient:string; sender:string; dedication:string; signature:string; subtitle:string;
  photos:Photo[]; videoUrl:string; musicUrl:string; question:string; intro:string;
  yesLabel:string; noLabel:string; noMessages:string[]; yesResponse:string; roomSlug:string;
};
export const defaultConfig:MuseumConfig={recipient:'Someone wonderful',sender:'Someone who cares',dedication:'Some moments deserve a place that time cannot reach.',signature:'With all my heart',subtitle:'A COLLECTION OF OUR FAVOURITE MOMENTS',photos:[],videoUrl:'',musicUrl:'',question:'',intro:'There is one thing I would love to ask you…',yesLabel:'Yes',noLabel:'Not yet',noMessages:['Take your time.','No pressure — this is your moment.'],yesResponse:'A little more magic, just for us.',roomSlug:''};
