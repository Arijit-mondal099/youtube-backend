// async_handler function take a function and return a function
const asyncHandler = ( requestHandler ) => {
    return ( req, res, next ) => {
        Promise
            .resolve( requestHandler(req, res, next) )
            .catch( (err) => next(err) );
    };
};

// const async_handler = (fn) => async (req, res, next) => {
//     try {
//         await fn(req, res, next)
//     } catch (err) {
//         return res.status(err.code || 500).json({
//             success: false,
//             massage: err.massage
//         })
//     }
// }

export { asyncHandler };
