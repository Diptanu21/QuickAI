import sql from "../configs/db.js";


//function to get the creations of an user
export const getUserCreations =async(req,res)=>{
    try {
          const {userId} = req.auth();

          const creations = await sql`SELECT * FROM creations WHERE user_id=${userId} ORDER BY created_at DESC`;
           res.json({ success: true, creations });

    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}

//function to get the creations that we will be published in community page
export const getPublishedCreations=async(req,res)=>{
    try{
        const creations=await sql`SELECT * FROM creations WHERE publish = true ORDER BY created_at DESC`;

        res.json({success:true,creations});
    }catch(error){
        res.json({success:false,message:error.message});
    }
}


//function to like and dislike and creation
export const toggleLikeCreation = async (req,res)=>{
    try{
        const {userId}=req.auth();
        const {id}=req.body;

        //fetch the creation using its id,id is the id of that creation wich we click like or dislike
        const [creation]=await sql`SELECT * FROM creations WHERE id=${id}`;

        if(!creation){//if no creation found of that "id"
            return res.json({success:false,message:"creation not found"});
        }

        //if creation found
        const currentLikes=creation.likes;
        const userIdStr=userId.toString();

        let updatedLikes;
        let message;

        //so,if already liked then on clicking like it gets unliked,else liked
        if(currentLikes.includes(userIdStr)){
            updatedLikes=currentLikes.filter((user)=>user!==userIdStr);
            message='Creation Unliked';
        }else{
            updatedLikes=[...currentLikes,userIdStr];
            message='Creation liked';
        }

        const formattedArray=`{${updatedLikes.join(',')}}`;

        //now update the likes in sql table
        await sql`UPDATE creations SET likes=${formattedArray}::text[] WHERE id=${id}`;

        res.json({success:true,message});

    }catch(error){
        res.json({success:false,message:error.message});
    }
}