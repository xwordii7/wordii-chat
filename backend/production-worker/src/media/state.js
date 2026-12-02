export function validateMediaTransition(from,to) {

  const transitions = {

    PENDING_UPLOAD:[
      "UPLOADED","REJECTED","CANCELLED","EXPIRED"
    ],

    UPLOADED:[
      "VALIDATING","REJECTED","EXPIRED"
    ],

    VALIDATING:[
      "VALIDATED","REJECTED","EXPIRED"
    ],

    VALIDATED:[
      "PUBLISHED","REJECTED","EXPIRED"
    ],

    PUBLISHED:["DELETED"],

    CANCELLED:[],

    EXPIRED:[],

    REJECTED:[],

    DELETED:[]

  };

  return transitions[from]?.includes(to) === true;

}
